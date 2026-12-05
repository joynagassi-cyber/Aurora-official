//! Gateway MiraEngineGateway 1.0.0 au-dessus de `figcraft-engine`.
//!
//! Seule voie d'accès de MIRACraft au moteur FigCraft : JSON versionné, aucune
//! structure interne du moteur ne traverse la frontière. Voir
//! `docs/miracraft/integration/engine-gateway.md`.

pub mod commands;
pub mod contract;
mod exports;

use std::collections::BTreeMap;

use base64::Engine as _;
use figcraft_doc::{Document, NodeId};
use figcraft_engine::{EngineError, Session};
use serde_json::{Map, Value, json};

use contract::{
    CONTRACT_VERSION, ENGINE, ENGINE_COMMIT, ENGINE_VERSION, Envelope, ErrorCode, GatewayError,
    MAX_COMMANDS_PER_BATCH, MAX_DOCUMENT_BYTES, MAX_PREVIEW_EDGE, Result,
};

/// Point d'entrée : une instance par moteur, plusieurs documents par instance.
#[derive(Default)]
pub struct Gateway {
    documents: BTreeMap<String, DocSession>,
    idempotency: BTreeMap<String, Idempotent>,
    next_document: u64,
    next_asset: u64,
}

struct DocSession {
    engine: Session,
    revision: u64,
    unavailable: bool,
    meta: DocMeta,
}

struct DocMeta {
    title: String,
    unit: String,
    color_profile: String,
    root_frame: NodeId,
}

struct Idempotent {
    fingerprint: String,
    result: Value,
    warnings: Vec<String>,
}

impl Gateway {
    pub fn new() -> Self {
        // Le moteur ne scanse pas les polices de lui-même : sans cet appel la mise
        // en page garde width = 1.0 et les glyphes exportés sont vides.
        figcraft_text::scan_system_fonts_on_demand();
        Gateway::default()
    }

    /// Traite une requête JSON. Ne panique jamais : toute erreur devient une réponse `error`.
    pub fn handle(&mut self, request: &Value) -> Value {
        let envelope = match contract::parse_envelope(request) {
            Ok(envelope) => envelope,
            Err(error) => {
                let (request_id, operation) = contract::best_effort(request);
                return contract::error_response(&request_id, &operation, &error);
            }
        };
        let request_id = envelope.request_id.clone();
        let operation = envelope.operation.clone();
        match self.execute(&envelope, request) {
            Ok((result, warnings)) => contract::ok_response(&request_id, &operation, result, &warnings),
            Err(error) => contract::error_response(&request_id, &operation, &error),
        }
    }

    /// Découverte des capacités, sans charger de document (GW-010).
    pub fn descriptor(&self) -> Value {
        let capabilities: Vec<Value> = commands::CAPABILITIES
            .iter()
            .map(|capability| {
                json!({
                    "id": capability.id,
                    "version": 1,
                    "risk": capability.risk,
                    "undoable": capability.undoable,
                })
            })
            .collect();
        json!({
            "engine": ENGINE,
            "engineVersion": ENGINE_VERSION,
            "commit": ENGINE_COMMIT,
            "contractVersion": CONTRACT_VERSION,
            "documentTypes": ["figcraft.composition"],
            "formats": {
                "import": ["png", "svg", "pdf", "figcraft"],
                "export": ["png", "svg", "pdf", "webp", "jpeg", "figcraft"],
            },
            "capabilities": capabilities,
            "limits": {
                "maxDocumentBytes": MAX_DOCUMENT_BYTES,
                "maxPreviewEdge": MAX_PREVIEW_EDGE,
                "maxCommandsPerBatch": MAX_COMMANDS_PER_BATCH,
            },
        })
    }

    /// Marque un document comme indisponible (moteur arrêté, worker perdu).
    pub fn close_document(&mut self, document_id: &str) -> bool {
        match self.documents.get_mut(document_id) {
            Some(session) => {
                session.unavailable = true;
                true
            }
            None => false,
        }
    }

    pub fn revision(&self, document_id: &str) -> Option<u64> {
        self.documents.get(document_id).map(|session| session.revision)
    }

    /// Empreinte du document courant : sert aux tests d'atomicité et d'undo/redo.
    pub fn document_fingerprint(&self, document_id: &str) -> Option<String> {
        let session = self.documents.get(document_id)?;
        session.engine.doc().ok().map(exports::document_fingerprint)
    }

    fn execute(&mut self, envelope: &Envelope, request: &Value) -> Result<(Value, Vec<String>)> {
        let cache_key = envelope
            .idempotency_key
            .as_ref()
            .map(|key| format!("{}|{key}", envelope.document_id.as_deref().unwrap_or("-")));

        if let (Some(key), Some(cache_key)) = (&envelope.idempotency_key, &cache_key) {
            if let Some(cached) = self.idempotency.get(cache_key) {
                let fingerprint = fingerprint(request);
                if cached.fingerprint == fingerprint {
                    // requestId est renvoyé tel quel, même servi depuis le cache.
                    return Ok((cached.result.clone(), cached.warnings.clone()));
                }
                return Err(GatewayError::new(
                    ErrorCode::Conflict,
                    format!("idempotencyKey `{key}` réutilisée avec une requête différente"),
                ));
            }
        }

        let outcome = match envelope.operation.as_str() {
            "create_document" => self.create_document(envelope),
            "open_document" => self.open_document(envelope),
            "execute_command" => self.execute_command(envelope),
            "inspect_document" => self.inspect_document(envelope),
            "render_preview" => self.render_preview(envelope),
            "import_asset" => self.import_asset(envelope),
            "export_asset" => self.export_asset(envelope),
            "undo" => self.history(envelope, true),
            "redo" => self.history(envelope, false),
            other => Err(GatewayError::new(
                ErrorCode::UnsupportedOperation,
                format!("opération non implémentée : {other}"),
            )),
        }?;

        if let Some(cache_key) = cache_key {
            self.idempotency.insert(
                cache_key,
                Idempotent {
                    fingerprint: fingerprint(request),
                    result: outcome.0.clone(),
                    warnings: outcome.1.clone(),
                },
            );
        }
        Ok(outcome)
    }

    fn create_document(&mut self, envelope: &Envelope) -> Result<(Value, Vec<String>)> {
        let title = contract::str_field(&envelope.payload, "title")?;
        let width = contract::f64_field(&envelope.payload, "width")?;
        let height = contract::f64_field(&envelope.payload, "height")?;
        let unit = contract::str_field(&envelope.payload, "unit")?;
        let profile = contract::str_field(&envelope.payload, "colorProfile")?;
        let _template = contract::opt_str(&envelope.payload, "template")?;

        if !(0.0..=100_000.0).contains(&width) || width <= 0.0 || !(0.0..=100_000.0).contains(&height) || height <= 0.0 {
            return Err(GatewayError::new(
                ErrorCode::InvalidRequest,
                "width et height doivent être dans ]0, 100000]",
            ));
        }

        let mut warnings = Vec::new();
        let (width, height) = match unit {
            "px" => (width, height),
            "mm" => {
                warnings.push("unité mm convertie en px à 96 dpi (1 mm = 3,7795 px)".to_string());
                (width * 96.0 / 25.4, height * 96.0 / 25.4)
            }
            other => {
                return Err(GatewayError::new(
                    ErrorCode::InvalidRequest,
                    format!("unité inconnue : {other} (px ou mm)"),
                ));
            }
        };
        let color_profile = match exports::color_profile(profile, &mut warnings) {
            figcraft_doc::color::ColorProfile::Srgb => "srgb",
            figcraft_doc::color::ColorProfile::DisplayP3 => "display-p3",
        };

        let document_id = match &envelope.document_id {
            Some(id) => id.clone(),
            None => {
                self.next_document += 1;
                format!("doc_{:04}", self.next_document)
            }
        };
        if self.documents.contains_key(&document_id) {
            return Err(GatewayError::new(
                ErrorCode::Conflict,
                format!("le document `{document_id}` existe déjà dans cette session"),
            ));
        }

        let mut engine = Session::new();
        engine
            .execute("file.rename", &json!({ "name": title }))
            .map_err(engine_error)?;
        let page = engine.page().map_err(engine_error)?;
        let created = engine
            .execute(
                "node.create",
                &json!({
                    "type": "frame",
                    "x": 0.0,
                    "y": 0.0,
                    "width": width,
                    "height": height,
                    "name": title,
                    "props": { "fill": "#FFFFFF" },
                    "select": false,
                }),
            )
            .map_err(engine_error)?;
        let root_frame = created
            .get("id")
            .and_then(Value::as_u64)
            .map(NodeId)
            .ok_or_else(|| GatewayError::new(ErrorCode::Internal, "node.create sans id"))?;

        let meta = DocMeta {
            title: title.to_string(),
            unit: unit.to_string(),
            color_profile: color_profile.to_string(),
            root_frame,
        };
        let result = json!({
            "documentId": document_id,
            "documentRevision": 0,
            "documentRef": {
                "kind": "figcraft",
                "pageId": node_ref(page),
                "rootFrameId": node_ref(root_frame),
                "width": width,
                "height": height,
                "unit": meta.unit,
                "colorProfile": meta.color_profile,
            },
        });
        self.documents.insert(
            document_id,
            DocSession { engine, revision: 0, unavailable: false, meta },
        );
        Ok((result, warnings))
    }

    fn open_document(&mut self, envelope: &Envelope) -> Result<(Value, Vec<String>)> {
        let document_id = envelope
            .document_id
            .clone()
            .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, "documentId requis"))?;
        let blob = envelope
            .payload
            .get("blob")
            .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, "`blob` est requis"))?;
        let bytes = blob_bytes(blob)?;

        let (doc, notes) = figcraft_format::load_bytes(&bytes).map_err(|error| {
            GatewayError::new(ErrorCode::InvalidDocument, format!("document illisible : {error}"))
        })?;
        let mut warnings: Vec<String> = notes;
        if warnings.is_empty() && doc.name.is_empty() {
            warnings.push("document sans nom".to_string());
        }
        let page = doc.first_page().ok_or_else(|| {
            GatewayError::new(ErrorCode::InvalidDocument, "document sans page")
        })?;
        let summary = json!({
            "title": doc.name,
            "pageCount": doc.pages.len(),
            "nodeCount": doc.node_count(),
        });
        let meta = DocMeta {
            title: doc.name.clone(),
            unit: "px".to_string(),
            color_profile: "srgb".to_string(),
            root_frame: page,
        };
        let engine = Session::with_document(doc);
        self.documents.insert(
            document_id.clone(),
            DocSession { engine, revision: 0, unavailable: false, meta },
        );
        Ok((
            json!({ "documentId": document_id, "documentRevision": 0, "summary": summary }),
            warnings,
        ))
    }

    fn execute_command(&mut self, envelope: &Envelope) -> Result<(Value, Vec<String>)> {
        let command_id = contract::str_field(&envelope.payload, "commandId")?.to_string();
        if commands::find(&command_id).is_none() {
            return Err(GatewayError::new(
                ErrorCode::UnsupportedOperation,
                format!("commande non exposée par le gateway : {command_id}"),
            )
            .with_details(json!({ "hint": "voir la découverte de capacités" })));
        }
        let mut params = envelope.payload.get("params").cloned().unwrap_or_else(|| json!({}));
        translate_node_refs(&mut params);
        let mut warnings = Vec::new();
        if contract::opt_str(&envelope.payload, "undoGroup")?.is_some() {
            warnings.push(
                "undoGroup ignoré : l'historique est local au moteur, un groupe MIRACraft n'a pas d'équivalent"
                    .to_string(),
            );
        }

        let document_id = envelope.document_id.clone().unwrap_or_default();
        let session = self.session_mut(envelope)?;
        let output = session
            .engine
            .execute(&command_id, &params)
            .map_err(engine_error)?;
        session.revision += 1;
        let revision = session.revision;

        Ok((
            json!({
                "documentId": document_id,
                "documentRevision": revision,
                "changedNodeIds": changed_node_ids(&output),
            }),
            warnings,
        ))
    }

    fn inspect_document(&mut self, envelope: &Envelope) -> Result<(Value, Vec<String>)> {
        let view = contract::str_field(&envelope.payload, "view")?.to_string();
        let depth = contract::opt_u32(&envelope.payload, "depth")?.unwrap_or(4).clamp(1, 32) as usize;
        let document_id = envelope.document_id.clone().unwrap_or_default();
        let session = self.session_mut(envelope)?;
        let revision = session.revision;
        let meta = &session.meta;
        let doc = session.engine.doc().map_err(engine_error)?;

        let mut warnings = Vec::new();
        let result = match view.as_str() {
            "summary" => {
                let pages: Vec<Value> = doc
                    .pages
                    .iter()
                    .filter_map(|page| doc.node(*page))
                    .map(|page| {
                        json!({
                            "id": node_ref(page.id),
                            "name": page.name,
                            "width": page.width,
                            "height": page.height,
                        })
                    })
                    .collect();
                let bounds = doc.page_content_bounds(doc.first_page().unwrap_or(NodeId(0))).map(rect_json);
                json!({
                    "documentId": document_id,
                    "documentRevision": revision,
                    "title": meta.title,
                    "unit": meta.unit,
                    "colorProfile": meta.color_profile,
                    "pageCount": doc.pages.len(),
                    "nodeCount": doc.node_count(),
                    "rootFrameId": node_ref(meta.root_frame),
                    "pages": pages,
                    "bounds": bounds,
                })
            }
            "tree" => {
                let page = doc.first_page().ok_or_else(|| {
                    GatewayError::new(ErrorCode::InvalidDocument, "document sans page")
                })?;
                let root = doc
                    .node(page)
                    .map(|node| node_json(doc, node, depth))
                    .ok_or_else(|| GatewayError::new(ErrorCode::Internal, "page absente"))?;
                json!({
                    "documentId": document_id,
                    "documentRevision": revision,
                    "depth": depth,
                    "root": root,
                })
            }
            "selection" => {
                let ids = envelope
                    .payload
                    .get("nodeIds")
                    .and_then(Value::as_array)
                    .ok_or_else(|| {
                        GatewayError::new(ErrorCode::InvalidRequest, "`nodeIds` est requis pour la vue selection")
                    })?;
                if ids.len() > 500 {
                    return Err(GatewayError::new(ErrorCode::ResourceLimit, "au plus 500 nodeIds"));
                }
                let mut nodes = Vec::new();
                for value in ids {
                    let raw = value.as_str().unwrap_or_default();
                    match parse_node_ref(raw) {
                        Some(id) if doc.node(id).is_some() => {
                            nodes.push(node_json(doc, doc.node(id).unwrap(), 1));
                        }
                        _ => warnings.push(format!("nœud inconnu ignoré : {raw}")),
                    }
                }
                json!({ "documentId": document_id, "documentRevision": revision, "nodes": nodes })
            }
            other => {
                return Err(GatewayError::new(
                    ErrorCode::InvalidRequest,
                    format!("vue inconnue : {other} (summary, tree ou selection)"),
                ));
            }
        };
        Ok((result, warnings))
    }

    fn render_preview(&mut self, envelope: &Envelope) -> Result<(Value, Vec<String>)> {
        let max_width = contract::opt_u32(&envelope.payload, "maxWidth")?.unwrap_or(1024);
        let max_height = contract::opt_u32(&envelope.payload, "maxHeight")?.unwrap_or(1024);
        let format = contract::opt_str(&envelope.payload, "format")?.unwrap_or("png");
        let background = contract::opt_str(&envelope.payload, "background")?;
        if max_width == 0 || max_height == 0 {
            return Err(GatewayError::new(ErrorCode::InvalidRequest, "maxWidth et maxHeight doivent être positifs"));
        }

        let document_id = envelope.document_id.clone().unwrap_or_default();
        let session = self.session_mut(envelope)?;
        let revision = session.revision;
        let doc = session.engine.doc().map_err(engine_error)?;
        let page = doc
            .first_page()
            .ok_or_else(|| GatewayError::new(ErrorCode::InvalidDocument, "document sans page"))?;
        let rendered = exports::preview(doc, page, max_width, max_height, format, background)?;

        Ok((
            json!({
                "documentId": document_id,
                "documentRevision": revision,
                "width": rendered.width,
                "height": rendered.height,
                "blob": exports::blob(&rendered.bytes, rendered.mime),
            }),
            rendered.warnings,
        ))
    }

    fn import_asset(&mut self, envelope: &Envelope) -> Result<(Value, Vec<String>)> {
        let kind = contract::str_field(&envelope.payload, "kind")?.to_string();
        let name = contract::str_field(&envelope.payload, "name")?.to_string();
        let mime = contract::str_field(&envelope.payload, "mimeType")?.to_string();
        let blob = envelope
            .payload
            .get("blob")
            .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, "`blob` est requis"))?;
        let bytes = blob_bytes(blob)?;
        validate_asset(&kind, &bytes)?;

        self.next_asset += 1;
        let asset_id = format!("asset_{:04}", self.next_asset);
        let sha256 = exports::sha256_hex(&bytes);
        let mut warnings = Vec::new();
        if let Some(document_id) = &envelope.document_id {
            if self.documents.contains_key(document_id) {
                warnings.push(format!(
                    "asset `{asset_id}` enregistré côté gateway mais non inséré dans `{document_id}` : utiliser image.place"
                ));
            } else {
                warnings.push(format!("document `{document_id}` inconnu : asset enregistré seul"));
            }
        }

        let result = json!({
            "assetId": asset_id,
            "blob": exports::blob(&bytes, &mime),
            "metadata": {
                "kind": kind,
                "name": name,
                "mimeType": mime,
                "bytes": bytes.len(),
                "sha256": sha256,
                "provenance": envelope.payload.get("provenance").cloned().unwrap_or(Value::Null),
            },
        });
        Ok((result, warnings))
    }

    fn export_asset(&mut self, envelope: &Envelope) -> Result<(Value, Vec<String>)> {
        let format = contract::str_field(&envelope.payload, "format")?.to_string();
        let scale = contract::opt_f64(&envelope.payload, "scale")?.unwrap_or(1.0);
        let quality = contract::opt_u64_field(&envelope.payload, "quality")?
            .map(|value| value.clamp(1, 100) as u8);
        let profile = contract::opt_str(&envelope.payload, "colorProfile")?.unwrap_or("srgb");
        if !(0.05..=8.0).contains(&scale) {
            return Err(GatewayError::new(ErrorCode::InvalidRequest, "scale doit être dans [0.05, 8]"));
        }
        if let Some(pages) = envelope.payload.get("pages").and_then(Value::as_array) {
            if pages.len() > 1 {
                return Err(GatewayError::new(
                    ErrorCode::UnsupportedOperation,
                    "export multi-pages non supporté par le contrat 1.0 : demander une page à la fois",
                ));
            }
        }

        let document_id = envelope.document_id.clone().unwrap_or_default();
        let session = self.session_mut(envelope)?;
        let doc = session.engine.doc().map_err(engine_error)?;
        let page = doc
            .first_page()
            .ok_or_else(|| GatewayError::new(ErrorCode::InvalidDocument, "document sans page"))?;
        let rendered = exports::export(doc, page, &format, scale, quality, profile)?;

        Ok((
            json!({
                "documentId": document_id,
                "documentRevision": session.revision,
                "format": format,
                "mimeType": rendered.mime,
                "width": rendered.width,
                "height": rendered.height,
                "blob": exports::blob(&rendered.bytes, rendered.mime),
            }),
            rendered.warnings,
        ))
    }

    fn history(&mut self, envelope: &Envelope, undo: bool) -> Result<(Value, Vec<String>)> {
        let steps = contract::opt_u64_field(&envelope.payload, "steps")?.unwrap_or(1).clamp(1, 100);
        let document_id = envelope.document_id.clone().unwrap_or_default();
        let session = self.session_mut(envelope)?;
        let mut done = 0u64;
        for _ in 0..steps {
            let moved = if undo { session.engine.undo() } else { session.engine.redo() }.map_err(engine_error)?;
            if !moved {
                break;
            }
            session.revision += 1;
            done += 1;
        }
        let mut warnings = Vec::new();
        if done < steps {
            warnings.push(format!(
                "{} demandé(s), {done} effectué(s) : historique épuisé",
                if undo { "undo" } else { "redo" }
            ));
        }
        let revision = session.revision;
        let mut result = json!({ "documentId": document_id, "documentRevision": revision });
        result[if undo { "undone" } else { "redone" }] = json!(done);
        Ok((result, warnings))
    }

    fn session_mut<'a>(&'a mut self, envelope: &Envelope) -> Result<&'a mut DocSession> {
        let document_id = envelope
            .document_id
            .as_deref()
            .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, "documentId requis"))?;
        let session = self.documents.get_mut(document_id).ok_or_else(|| {
            GatewayError::new(ErrorCode::NotFound, format!("document inconnu : {document_id}"))
        })?;
        if session.unavailable {
            return Err(GatewayError::new(
                ErrorCode::EngineUnavailable,
                format!("moteur indisponible pour `{document_id}`"),
            ));
        }
        if let Some(expected) = envelope.expected_revision {
            if expected != session.revision {
                return Err(GatewayError::new(
                    ErrorCode::Conflict,
                    format!("révision attendue {expected}, révision courante {}", session.revision),
                )
                .with_details(json!({ "expectedRevision": expected, "documentRevision": session.revision })));
            }
        }
        Ok(session)
    }
}

pub fn engine_error(error: EngineError) -> GatewayError {
    match error {
        EngineError::UnknownCommand(command) => GatewayError::new(
            ErrorCode::UnsupportedOperation,
            format!("commande inconnue du moteur : {command}"),
        ),
        EngineError::Disabled(command, message) => GatewayError::new(
            ErrorCode::UnsupportedOperation,
            format!("commande indisponible `{command}` : {message}"),
        ),
        EngineError::BadParams { cmd, msg } => {
            GatewayError::new(ErrorCode::ValidationFailed, format!("paramètres invalides pour `{cmd}` : {msg}"))
        }
        EngineError::NoDocument => GatewayError::new(ErrorCode::InvalidDocument, "aucun document ouvert"),
        EngineError::NoNode(id) => GatewayError::new(ErrorCode::NotFound, format!("nœud inconnu : {}", id.0)),
        EngineError::Other(message) => GatewayError::new(ErrorCode::ValidationFailed, message),
        EngineError::FigImportBudget(message) => GatewayError::new(ErrorCode::ResourceLimit, message),
        EngineError::NoGesture => GatewayError::new(ErrorCode::ValidationFailed, "aucun geste en cours"),
        EngineError::Waiting => {
            GatewayError::new(ErrorCode::EngineUnavailable, "le moteur attend une réponse distante")
        }
        EngineError::Internal { cmd, msg } => {
            GatewayError::new(ErrorCode::Internal, format!("défaut interne dans `{cmd}` : {msg}"))
        }
    }
}

pub fn node_ref(id: NodeId) -> String {
    format!("n{}", id.0)
}

fn parse_node_ref(value: &str) -> Option<NodeId> {
    value.strip_prefix('n')?.parse::<u64>().ok().map(NodeId)
}

fn rect_json(rect: figcraft_doc::geom::Rect) -> Value {
    json!({ "x": rect.x0, "y": rect.y0, "width": rect.width(), "height": rect.height() })
}

fn node_json(doc: &Document, node: &figcraft_doc::Node, depth: usize) -> Value {
    let bounds = doc.world_bounds(node.id).map(rect_json);
    let mut out = json!({
        "id": node_ref(node.id),
        "type": node.kind.type_name().to_ascii_lowercase(),
        "name": node.name,
        "bounds": bounds,
        "visible": node.visible,
        "childCount": node.children.len(),
    });
    if depth > 1 && !node.children.is_empty() {
        let children: Vec<Value> = node
            .children
            .iter()
            .filter_map(|child| doc.node(*child))
            .map(|child| node_json(doc, child, depth - 1))
            .collect();
        out["children"] = Value::Array(children);
    }
    out
}

/// Les identifiants exposés à MIRACraft sont opaques (`n42`) ; le moteur attend des entiers.
/// Toute chaîne de cette forme, à n'importe quelle profondeur des paramètres, est traduite.
fn translate_node_refs(value: &mut Value) {
    match value {
        Value::String(text) => {
            if let Some(id) = parse_node_ref(text) {
                *value = json!(id.0);
            }
        }
        Value::Array(items) => items.iter_mut().for_each(translate_node_refs),
        Value::Object(map) => map.values_mut().for_each(translate_node_refs),
        _ => {}
    }
}

fn changed_node_ids(output: &Value) -> Vec<String> {
    let mut ids = Vec::new();
    for key in ["id", "ids", "nodeIds", "created"] {
        match output.get(key) {
            Some(Value::Number(number)) => {
                if let Some(raw) = number.as_u64() {
                    ids.push(node_ref(NodeId(raw)));
                }
            }
            Some(Value::Array(values)) => {
                for value in values {
                    if let Some(raw) = value.as_u64() {
                        ids.push(node_ref(NodeId(raw)));
                    }
                }
            }
            _ => {}
        }
    }
    ids.sort();
    ids.dedup();
    ids
}

fn fingerprint(request: &Value) -> String {
    let mut canonical: Map<String, Value> = request.as_object().cloned().unwrap_or_default();
    canonical.remove("requestId");
    exports::sha256_hex(serde_json::to_string(&canonical).unwrap_or_default().as_bytes())
}

fn blob_bytes(blob: &Value) -> Result<Vec<u8>> {
    let map = contract::object(blob, "blob")?;
    let kind = contract::str_field(map, "kind")?;
    match kind {
        "base64" => {
            let declared = contract::opt_u64_field(map, "bytes")?.unwrap_or(0);
            if declared > MAX_DOCUMENT_BYTES {
                return Err(GatewayError::new(
                    ErrorCode::ResourceLimit,
                    format!("blob de {declared} octets au-delà de la limite {MAX_DOCUMENT_BYTES}"),
                ));
            }
            let data = contract::str_field(map, "data")?;
            let bytes = base64::engine::general_purpose::STANDARD.decode(data).map_err(|error| {
                GatewayError::new(ErrorCode::InvalidRequest, format!("base64 invalide : {error}"))
            })?;
            if bytes.len() as u64 > MAX_DOCUMENT_BYTES {
                return Err(GatewayError::new(
                    ErrorCode::ResourceLimit,
                    format!("blob de {} octets au-delà de la limite {MAX_DOCUMENT_BYTES}", bytes.len()),
                ));
            }
            Ok(bytes)
        }
        "project-path" => Err(GatewayError::new(
            ErrorCode::UnsupportedOperation,
            "BlobRef project-path non supporté : le moteur ne lit pas le système de fichiers, transmettre les octets",
        )),
        other => Err(GatewayError::new(ErrorCode::InvalidRequest, format!("kind de blob inconnu : {other}"))),
    }
}

fn validate_asset(kind: &str, bytes: &[u8]) -> Result<()> {
    let ok = match kind {
        "image" => {
            bytes.starts_with(b"\x89PNG\r\n\x1a\n")
                || bytes.starts_with(&[0xFF, 0xD8, 0xFF])
                || (bytes.starts_with(b"RIFF") && bytes.len() > 11 && &bytes[8..12] == b"WEBP")
                || bytes.starts_with(b"GIF8")
                || looks_like_svg(bytes)
        }
        "svg" => looks_like_svg(bytes),
        "font" => {
            bytes.starts_with(b"wOFF")
                || bytes.starts_with(b"wOF2")
                || bytes.starts_with(&[0x00, 0x01, 0x00, 0x00])
                || bytes.starts_with(b"OTTO")
                || bytes.starts_with(b"true")
        }
        other => {
            return Err(GatewayError::new(
                ErrorCode::InvalidRequest,
                format!("kind d'asset inconnu : {other} (image, svg ou font)"),
            ));
        }
    };
    if !ok {
        return Err(GatewayError::new(
            ErrorCode::ValidationFailed,
            format!("les octets ne correspondent pas au type `{kind}` annoncé"),
        ));
    }
    Ok(())
}

fn looks_like_svg(bytes: &[u8]) -> bool {
    let head = String::from_utf8_lossy(&bytes[..bytes.len().min(512)]);
    head.contains("<svg")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn node_refs_round_trip() {
        assert_eq!(parse_node_ref(&node_ref(NodeId(42))), Some(NodeId(42)));
        assert_eq!(parse_node_ref("x42"), None);
    }

    #[test]
    fn translates_opaque_node_refs_in_params() {
        let mut params = json!({ "ids": ["n3", "n4"], "props": { "x": 1.0, "name": "n5" }, "text": "nope" });
        translate_node_refs(&mut params);
        assert_eq!(params["ids"], json!([3, 4]));
        assert_eq!(params["props"]["name"], json!(5));
        assert_eq!(params["text"], json!("nope"));
    }

    #[test]
    fn fingerprint_ignores_request_id() {
        let a = json!({ "requestId": "req_a", "operation": "undo" });
        let b = json!({ "requestId": "req_b", "operation": "undo" });
        assert_eq!(fingerprint(&a), fingerprint(&b));
    }

    #[test]
    fn rejects_bytes_above_limit() {
        let blob = json!({ "kind": "base64", "mimeType": "application/x-figcraft", "data": "AAAA", "bytes": MAX_DOCUMENT_BYTES + 1 });
        let error = blob_bytes(&blob).unwrap_err();
        assert_eq!(error.code, ErrorCode::ResourceLimit);
    }

    #[test]
    fn validates_asset_magic() {
        assert!(validate_asset("image", b"\x89PNG\r\n\x1a\nrest").is_ok());
        assert!(validate_asset("svg", br#"<svg xmlns="http://www.w3.org/2000/svg"/>"#).is_ok());
        assert_eq!(validate_asset("image", b"not an image").unwrap_err().code, ErrorCode::ValidationFailed);
    }
}
