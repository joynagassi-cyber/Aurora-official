//! Aperçus et exports : toute la conversion pixels/octets passe par ici.

use figcraft_doc::color::{Color, ColorProfile};
use figcraft_doc::{Document, ExportFormat, NodeId, PrintSettings};
use figcraft_render::{Options, View, render_view};
use serde_json::json;

use crate::contract::{ErrorCode, GatewayError, MAX_PREVIEW_EDGE, Result};

pub struct Rendered {
    pub bytes: Vec<u8>,
    pub width: u32,
    pub height: u32,
    pub mime: &'static str,
    pub warnings: Vec<String>,
}

pub fn color_profile(requested: &str, warnings: &mut Vec<String>) -> ColorProfile {
    match requested.to_ascii_lowercase().as_str() {
        "srgb" | "s-rgb" | "rgb" => ColorProfile::Srgb,
        "display-p3" | "p3" | "displayp3" => ColorProfile::DisplayP3,
        other => {
            warnings.push(format!(
                "profil `{other}` non supporté par FigCraft (sRGB ou Display-P3) : export en sRGB"
            ));
            ColorProfile::Srgb
        }
    }
}

fn format_of(name: &str) -> Result<(ExportFormat, &'static str)> {
    match name {
        "png" => Ok((ExportFormat::Png, "image/png")),
        "jpeg" | "jpg" => Ok((ExportFormat::Jpg, "image/jpeg")),
        "webp" => Ok((ExportFormat::Webp, "image/webp")),
        other => Err(GatewayError::new(
            ErrorCode::UnsupportedOperation,
            format!("format d'image non supporté : {other}"),
        )),
    }
}

fn bounds(doc: &Document, page: NodeId) -> Result<figcraft_doc::geom::Rect> {
    doc.page_content_bounds(page).ok_or_else(|| {
        GatewayError::new(ErrorCode::ValidationFailed, "la page n'a aucun contenu à rendre")
    })
}

/// Aperçu borné par `max_width` × `max_height`, jamais au-delà de `MAX_PREVIEW_EDGE`.
pub fn preview(
    doc: &Document,
    page: NodeId,
    max_width: u32,
    max_height: u32,
    format: &str,
    background: Option<&str>,
) -> Result<Rendered> {
    let (export_format, mime) = format_of(format)?;
    let area = bounds(doc, page)?;
    let mut warnings = Vec::new();

    let fit = (max_width as f64 / area.width().max(1e-6))
        .min(max_height as f64 / area.height().max(1e-6));
    let scale = fit.min(MAX_PREVIEW_EDGE as f64 / area.width().max(1e-6))
        .min(MAX_PREVIEW_EDGE as f64 / area.height().max(1e-6));
    let width = ((area.width() * scale).round() as u32).clamp(1, MAX_PREVIEW_EDGE);
    let height = ((area.height() * scale).round() as u32).clamp(1, MAX_PREVIEW_EDGE);
    if scale < fit {
        warnings.push(format!("aperçu borné à {MAX_PREVIEW_EDGE} px de côté"));
    }

    let mut options = Options::default();
    if let Some(hex) = background {
        options.background = Some(Color::from_hex(hex).ok_or_else(|| {
            GatewayError::new(ErrorCode::InvalidRequest, format!("couleur de fond invalide : {hex}"))
        })?);
    }

    let view = View { origin: (area.x0, area.y0), scale, width, height };
    let pixmap = render_view(doc, page, &view, &options).ok_or_else(|| {
        GatewayError::new(ErrorCode::Internal, "le moteur n'a pas pu produire l'aperçu")
    })?;
    let bytes = figcraft_render::encode_export(&pixmap, export_format, doc.color_profile)
        .map_err(|message| GatewayError::new(ErrorCode::Internal, message))?;

    Ok(Rendered { bytes, width, height, mime, warnings })
}

/// Export contractuel : le format et le profil demandés, ou une erreur.
pub fn export(
    doc: &Document,
    page: NodeId,
    format: &str,
    scale: f64,
    quality: Option<u8>,
    profile: &str,
) -> Result<Rendered> {
    let mut warnings = Vec::new();
    let color_profile = color_profile(profile, &mut warnings);

    if format == "figcraft" {
        let bytes = figcraft_format::save_bytes(doc, None)
            .map_err(|error| GatewayError::new(ErrorCode::Internal, error.to_string()))?;
        return Ok(Rendered { bytes, width: 0, height: 0, mime: "application/x-figcraft", warnings });
    }

    if format == "svg" {
        let children = doc.node(page).map(|node| node.children.clone()).unwrap_or_default();
        let svg = figcraft_svg::try_export_svg(doc, &children, &figcraft_svg::SvgOptions::default())
            .map_err(|message| GatewayError::new(ErrorCode::Internal, message.to_string()))?;
        return Ok(Rendered {
            bytes: svg.into_bytes(),
            width: 0,
            height: 0,
            mime: "image/svg+xml",
            warnings,
        });
    }

    if format == "pdf" {
        let (bytes, _pages) = figcraft_engine::cmd::file::frames_pdf(doc, page, &PrintSettings::default())
            .map_err(crate::engine_error)?;
        warnings.push("PDF : texte embarqué en police Type0, effets non vectorisables aplatissés".into());
        return Ok(Rendered { bytes, width: 0, height: 0, mime: "application/pdf", warnings });
    }

    let (export_format, mime) = format_of(format)?;
    let area = bounds(doc, page)?;
    let width = ((area.width() * scale).round() as u32).clamp(1, MAX_PREVIEW_EDGE);
    let height = ((area.height() * scale).round() as u32).clamp(1, MAX_PREVIEW_EDGE);
    if (width as f64) < area.width() * scale - 0.5 || (height as f64) < area.height() * scale - 0.5 {
        warnings.push(format!("export borné à {MAX_PREVIEW_EDGE} px de côté"));
    }

    let view = View { origin: (area.x0, area.y0), scale, width, height };
    let pixmap = render_view(doc, page, &view, &Options::default()).ok_or_else(|| {
        GatewayError::new(ErrorCode::Internal, "le moteur n'a pas pu rendre l'export")
    })?;
    let bytes = match quality {
        Some(quality) => {
            figcraft_render::encode_export_with(&pixmap, export_format, color_profile, quality)
        }
        None => figcraft_render::encode_export(&pixmap, export_format, color_profile),
    }
    .map_err(|message| GatewayError::new(ErrorCode::Internal, message))?;

    Ok(Rendered { bytes, width, height, mime, warnings })
}

/// Empreinte lisible d'un état de document, utilisée par les tests de contrat.
pub fn document_fingerprint(doc: &Document) -> String {
    use sha2::{Digest, Sha256};
    let bytes = figcraft_format::save_bytes(doc, None).unwrap_or_default();
    format!("{:x}", Sha256::digest(bytes))
}

pub fn blob(bytes: &[u8], mime: &str) -> serde_json::Value {
    use base64::Engine as _;
    json!({
        "kind": "base64",
        "mimeType": mime,
        "data": base64::engine::general_purpose::STANDARD.encode(bytes),
        "sha256": sha256_hex(bytes),
        "bytes": bytes.len(),
    })
}

pub fn sha256_hex(bytes: &[u8]) -> String {
    use sha2::{Digest, Sha256};
    format!("{:x}", Sha256::digest(bytes))
}
