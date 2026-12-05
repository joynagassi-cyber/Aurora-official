//! Tests de contrat GW-001 à GW-010, exécutés contre le vrai moteur FigCraft.

use std::sync::atomic::{AtomicU64, Ordering};

use mira_engine_figcraft::Gateway;
use serde_json::{Value, json};

static COUNTER: AtomicU64 = AtomicU64::new(1);

fn request_id() -> String {
    format!("req_{:06}", COUNTER.fetch_add(1, Ordering::Relaxed))
}

fn request(operation: &str, document: Option<&str>, payload: Value) -> Value {
    let mut body = json!({
        "contractVersion": "1.0.0",
        "requestId": request_id(),
        "engine": "figcraft",
        "operation": operation,
        "payload": payload,
    });
    if let Some(id) = document {
        body["documentId"] = json!(id);
    }
    body
}

fn create(gateway: &mut Gateway, id: &str) -> Value {
    let response = gateway.handle(&request(
        "create_document",
        Some(id),
        json!({ "title": "Affiche", "width": 640.0, "height": 400.0, "unit": "px", "colorProfile": "srgb" }),
    ));
    assert_eq!(response["status"], "ok", "{response}");
    response
}

fn rectangle(gateway: &mut Gateway, document: &str, revision: Option<u64>) -> Value {
    let mut body = request(
        "execute_command",
        Some(document),
        json!({
            "commandId": "shape.rectangle",
            "params": { "x": 10.0, "y": 10.0, "width": 100.0, "height": 60.0, "props": { "fill": "#2563EB" } }
        }),
    );
    if let Some(revision) = revision {
        body["expectedRevision"] = json!(revision);
    }
    gateway.handle(&body)
}

fn error_code(response: &Value) -> &str {
    response["error"]["code"].as_str().unwrap_or("<aucun code>")
}

#[test]
fn gw_001_unknown_major_is_refused_without_effect() {
    let mut gateway = Gateway::new();
    create(&mut gateway, "doc_a");
    let before = gateway.document_fingerprint("doc_a").unwrap();

    let mut body = request("execute_command", Some("doc_a"), json!({ "commandId": "file.rename", "params": { "name": "X" } }));
    body["contractVersion"] = json!("2.0.0");
    let response = gateway.handle(&body);

    assert_eq!(response["status"], "error");
    assert_eq!(error_code(&response), "INVALID_REQUEST");
    assert_eq!(gateway.revision("doc_a"), Some(0));
    assert_eq!(gateway.document_fingerprint("doc_a").unwrap(), before);
}

#[test]
fn gw_002_stale_revision_conflicts_without_effect() {
    let mut gateway = Gateway::new();
    create(&mut gateway, "doc_a");
    assert_eq!(rectangle(&mut gateway, "doc_a", Some(0))["status"], "ok");
    let before = gateway.document_fingerprint("doc_a").unwrap();

    let response = rectangle(&mut gateway, "doc_a", Some(0));

    assert_eq!(error_code(&response), "CONFLICT");
    assert_eq!(response["error"]["retriable"], true);
    assert_eq!(gateway.revision("doc_a"), Some(1));
    assert_eq!(gateway.document_fingerprint("doc_a").unwrap(), before);
}

#[test]
fn gw_003_idempotency_key_produces_one_effect() {
    let mut gateway = Gateway::new();
    create(&mut gateway, "doc_a");

    let mut first = request("execute_command", Some("doc_a"), json!({ "commandId": "file.rename", "params": { "name": "Unique" } }));
    first["idempotencyKey"] = json!("idem_test_0001");
    let mut second = first.clone();
    let second_request_id = request_id();
    second["requestId"] = json!(second_request_id);

    let first_response = gateway.handle(&first);
    let second_response = gateway.handle(&second);

    assert_eq!(first_response["status"], "ok", "{first_response}");
    assert_eq!(second_response["status"], "ok", "{second_response}");
    assert_eq!(first_response["result"]["documentRevision"], second_response["result"]["documentRevision"]);
    assert_eq!(gateway.revision("doc_a"), Some(1));
    // requestId renvoyé tel quel, même servi depuis le cache.
    assert_eq!(second_response["requestId"], json!(second_request_id));

    let mut different = second.clone();
    different["payload"]["params"]["name"] = json!("Autre");
    different["requestId"] = json!(request_id());
    assert_eq!(error_code(&gateway.handle(&different)), "CONFLICT");
}

#[test]
fn gw_004_invalid_command_leaves_revision_unchanged() {
    let mut gateway = Gateway::new();
    let created = create(&mut gateway, "doc_a");
    let page = created["result"]["documentRef"]["pageId"].as_str().unwrap().to_string();
    let before = gateway.document_fingerprint("doc_a").unwrap();

    // Grouper la page elle-même est refusé par le moteur : commande valide, contrainte violée.
    let response = gateway.handle(&request(
        "execute_command",
        Some("doc_a"),
        json!({ "commandId": "object.group", "params": { "ids": [page] } }),
    ));

    assert_eq!(error_code(&response), "VALIDATION_FAILED", "{response}");
    assert_eq!(response["error"]["retriable"], false);
    assert_eq!(gateway.revision("doc_a"), Some(0));
    assert_eq!(gateway.document_fingerprint("doc_a").unwrap(), before);

    let unknown = gateway.handle(&request(
        "execute_command",
        Some("doc_a"),
        json!({ "commandId": "plugins.runArbitraryCode", "params": {} }),
    ));
    assert_eq!(error_code(&unknown), "UNSUPPORTED_OPERATION");
}

#[test]
fn gw_005_undo_then_redo_restores_exact_fingerprint() {
    let mut gateway = Gateway::new();
    create(&mut gateway, "doc_a");
    rectangle(&mut gateway, "doc_a", None);
    gateway.handle(&request(
        "execute_command",
        Some("doc_a"),
        json!({ "commandId": "text.create", "params": { "text": "Bonjour", "x": 20.0, "y": 120.0 } }),
    ));
    let edited = gateway.document_fingerprint("doc_a").unwrap();
    let revision = gateway.revision("doc_a").unwrap();

    let undo = gateway.handle(&request("undo", Some("doc_a"), json!({ "steps": 2 })));
    assert_eq!(undo["status"], "ok", "{undo}");
    assert_eq!(undo["result"]["undone"], 2);
    assert_ne!(gateway.document_fingerprint("doc_a").unwrap(), edited);

    let redo = gateway.handle(&request("redo", Some("doc_a"), json!({ "steps": 2 })));
    assert_eq!(redo["result"]["redone"], 2);
    assert_eq!(gateway.document_fingerprint("doc_a").unwrap(), edited);
    assert_eq!(gateway.revision("doc_a"), Some(revision + 4));
}

#[test]
fn gw_006_preview_never_mutates_the_document() {
    let mut gateway = Gateway::new();
    create(&mut gateway, "doc_a");
    rectangle(&mut gateway, "doc_a", None);
    let before = gateway.document_fingerprint("doc_a").unwrap();

    let response = gateway.handle(&request(
        "render_preview",
        Some("doc_a"),
        json!({ "maxWidth": 320, "maxHeight": 200, "format": "png", "background": "#FFFFFF" }),
    ));

    assert_eq!(response["status"], "ok", "{response}");
    let width = response["result"]["width"].as_u64().unwrap();
    let height = response["result"]["height"].as_u64().unwrap();
    assert!(width <= 320 && height <= 200 && width > 0 && height > 0);
    assert_eq!(response["result"]["blob"]["kind"], "base64");
    assert_eq!(
        response["result"]["blob"]["sha256"].as_str().unwrap().len(),
        64,
        "empreinte sha256 attendue"
    );
    assert_eq!(gateway.revision("doc_a"), Some(1));
    assert_eq!(gateway.document_fingerprint("doc_a").unwrap(), before);
}

#[test]
fn gw_007_json_carries_no_native_handle() {
    let mut gateway = Gateway::new();
    let created = create(&mut gateway, "doc_a");
    let tree = gateway.handle(&request("inspect_document", Some("doc_a"), json!({ "view": "tree" })));

    for response in [&created, &tree] {
        let encoded = serde_json::to_string(response).unwrap();
        assert!(serde_json::from_str::<Value>(&encoded).is_ok());
        assert!(response.get("result").is_some_and(Value::is_object));
        assert!(response["result"].get("handle").is_none());
        assert!(response["result"].get("ptr").is_none());
    }
    let root_id = tree["result"]["root"]["id"].as_str().unwrap();
    assert!(root_id.starts_with('n') && root_id[1..].chars().all(|c| c.is_ascii_digit()));
    assert_eq!(tree["result"]["root"]["type"], "page");
}

#[test]
fn gw_008_unavailable_engine_does_not_block_others() {
    let mut gateway = Gateway::new();
    create(&mut gateway, "doc_a");
    create(&mut gateway, "doc_b");

    assert!(gateway.close_document("doc_a"));
    let unavailable = rectangle(&mut gateway, "doc_a", None);
    assert_eq!(error_code(&unavailable), "ENGINE_UNAVAILABLE");
    assert_eq!(unavailable["error"]["retriable"], true);

    let other = rectangle(&mut gateway, "doc_b", None);
    assert_eq!(other["status"], "ok", "{other}");
}

#[test]
fn gw_009_oversized_document_is_refused_before_loading() {
    let mut gateway = Gateway::new();
    let response = gateway.handle(&request(
        "open_document",
        Some("doc_big"),
        json!({
            "blob": {
                "kind": "base64",
                "mimeType": "application/x-figcraft",
                "data": "AAAA",
                "bytes": 268_435_457u64
            }
        }),
    ));
    assert_eq!(error_code(&response), "RESOURCE_LIMIT");
    assert_eq!(gateway.revision("doc_big"), None);
}

#[test]
fn gw_010_descriptor_needs_no_document() {
    let gateway = Gateway::new();
    let descriptor = gateway.descriptor();

    assert_eq!(descriptor["engine"], "figcraft");
    assert_eq!(descriptor["contractVersion"], "1.0.0");
    assert_eq!(descriptor["commit"], "113ad665e38b");
    let capabilities = descriptor["capabilities"].as_array().unwrap();
    assert_eq!(capabilities.len(), 24);
    let mut ids = std::collections::BTreeSet::new();
    for capability in capabilities {
        let id = capability["id"].as_str().unwrap();
        assert!(ids.insert(id.to_string()), "capacité dupliquée : {id}");
        assert!(matches!(capability["risk"].as_str(), Some("low" | "medium" | "high")));
        assert!(capability["undoable"].is_boolean());
    }
    assert!(descriptor["limits"]["maxPreviewEdge"].as_u64().unwrap() == 4096);
}

#[test]
fn journey_create_edit_inspect_export_reopen() {
    let mut gateway = Gateway::new();
    let created = create(&mut gateway, "doc_a");
    assert_eq!(created["result"]["documentRevision"], 0);
    assert_eq!(created["result"]["documentRef"]["unit"], "px");
    let root_frame = created["result"]["documentRef"]["rootFrameId"].as_str().unwrap().to_string();

    // Les commandes de création s'attachent au cadre racine : MIRACraft le désigne explicitement.
    let rect = gateway.handle(&request(
        "execute_command",
        Some("doc_a"),
        json!({ "commandId": "shape.rectangle", "params": { "x": 10.0, "y": 10.0, "width": 100.0, "height": 60.0, "parent": root_frame } }),
    ));
    assert_eq!(rect["status"], "ok", "{rect}");
    let text = gateway.handle(&request(
        "execute_command",
        Some("doc_a"),
        json!({ "commandId": "text.create", "params": { "text": "MIRACraft", "x": 20.0, "y": 200.0, "parent": root_frame, "props": { "fontSize": 32.0 } } }),
    ));
    assert_eq!(text["status"], "ok", "{text}");
    let text_id = text["result"]["changedNodeIds"][0].as_str().unwrap().to_string();

    let fill = gateway.handle(&request(
        "execute_command",
        Some("doc_a"),
        json!({ "commandId": "fill.set", "params": { "ids": [text_id], "color": "#0F172A" } }),
    ));
    assert_eq!(fill["status"], "ok", "{fill}");

    let summary = gateway.handle(&request("inspect_document", Some("doc_a"), json!({ "view": "summary" })));
    assert_eq!(summary["result"]["title"], "Affiche");
    assert_eq!(summary["result"]["pageCount"], 1);
    assert!(summary["result"]["nodeCount"].as_u64().unwrap() >= 3);

    let tree = gateway.handle(&request("inspect_document", Some("doc_a"), json!({ "view": "tree", "depth": 3 })));
    let frame = &tree["result"]["root"]["children"][0];
    assert_eq!(frame["type"], "frame");
    assert_eq!(frame["childCount"], 2);

    for (format, mime) in [
        ("png", "image/png"),
        ("svg", "image/svg+xml"),
        ("pdf", "application/pdf"),
        ("figcraft", "application/x-figcraft"),
    ] {
        let response = gateway.handle(&request(
            "export_asset",
            Some("doc_a"),
            json!({ "format": format, "scale": 1.0 }),
        ));
        assert_eq!(response["status"], "ok", "export {format} : {response}");
        assert_eq!(response["result"]["mimeType"], mime);
        assert!(response["result"]["blob"]["bytes"].as_u64().unwrap() > 100);
    }

    let exported = gateway.handle(&request("export_asset", Some("doc_a"), json!({ "format": "figcraft" })));
    let blob = exported["result"]["blob"].clone();
    let reopened = gateway.handle(&request("open_document", Some("doc_copy"), json!({ "blob": blob })));
    assert_eq!(reopened["status"], "ok", "{reopened}");
    assert_eq!(reopened["result"]["summary"]["title"], "Affiche");
    assert_eq!(reopened["result"]["summary"]["nodeCount"], summary["result"]["nodeCount"]);

    let import = gateway.handle(&request(
        "import_asset",
        None,
        json!({
            "kind": "image",
            "name": "logo.png",
            "mimeType": "image/png",
            "blob": { "kind": "base64", "mimeType": "image/png", "data": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==" }
        }),
    ));
    assert_eq!(import["status"], "ok", "{import}");
    assert_eq!(import["result"]["assetId"], "asset_0001");
    assert_eq!(import["result"]["metadata"]["sha256"].as_str().unwrap().len(), 64);
}

#[test]
fn not_found_and_invalid_requests_are_typed() {
    let mut gateway = Gateway::new();
    assert_eq!(error_code(&rectangle(&mut gateway, "doc_missing", None)), "NOT_FOUND");

    let mut body = request("execute_command", Some("doc_missing"), json!({ "commandId": "node.get" }));
    body["payload"] = json!("pas un objet");
    assert_eq!(error_code(&gateway.handle(&body)), "INVALID_REQUEST");

    let mut foreign = request("undo", Some("doc_missing"), json!({}));
    foreign["engine"] = json!("photocraft");
    assert_eq!(error_code(&gateway.handle(&foreign)), "INVALID_REQUEST");
}
