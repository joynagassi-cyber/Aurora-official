//! Preuve headless : pilote `figcraft-engine` sans egui, sans fenêtre, sans la CLI FigCraft.
//! Crée un document, le modifie, le sauvegarde, le rouvre et l'exporte en PNG, SVG et PDF.
//!
//! Rapport et mesures : `docs/miracraft/integration/poc/FIGCRAFT-HEADLESS-POC.md`.

use std::error::Error;
use std::path::PathBuf;

use figcraft_doc::{Document, ExportFormat, NodeId, PrintSettings};
use figcraft_engine::Session;
use serde_json::{Value, json};

type Res<T> = Result<T, Box<dyn Error>>;

fn created(session: &mut Session, command: &str, params: Value) -> Res<NodeId> {
    let out = session.execute(command, &params)?;
    let id = out
        .get("id")
        .and_then(Value::as_u64)
        .ok_or_else(|| format!("{command} n'a pas renvoyé d'id : {out}"))?;
    Ok(NodeId(id))
}

fn node_named(doc: &Document, page: NodeId, name: &str) -> Res<NodeId> {
    doc.find_by_name(name, Some(page))
        .into_iter()
        .find(|id| doc.node(*id).is_some_and(|node| node.name == name))
        .ok_or_else(|| format!("nœud `{name}` introuvable après réouverture").into())
}

fn main() {
    if let Err(error) = run() {
        eprintln!("ECHEC : {error}");
        std::process::exit(1);
    }
}

fn run() -> Res<()> {
    let out = PathBuf::from(std::env::args().nth(1).unwrap_or_else(|| "artifacts".into()));
    std::fs::create_dir_all(&out)?;

    // Le moteur ne scanne pas les polices de lui-même : sans cet appel, la mise en page
    // garde width = 1.0 et les glyphes exportés sont vides (réserve R2).
    figcraft_text::scan_system_fonts_on_demand();

    let mut session = Session::new();

    let frame = created(
        &mut session,
        "node.create",
        json!({
            "type": "frame", "x": 0.0, "y": 0.0, "width": 640.0, "height": 400.0,
            "name": "MIRACraft POC", "props": { "fill": "#F8FAFC" }, "select": false
        }),
    )?;
    let card = created(
        &mut session,
        "shape.rectangle",
        json!({
            "x": 48.0, "y": 120.0, "width": 240.0, "height": 140.0, "parent": frame,
            "name": "Card", "props": { "fill": "#2563EB", "cornerRadius": 16.0 }, "select": false
        }),
    )?;
    let title = created(
        &mut session,
        "text.create",
        json!({
            "text": "MIRACraft x FigCraft", "x": 48.0, "y": 40.0, "parent": frame,
            "name": "Title", "props": { "fontSize": 32.0, "fill": "#0F172A" }
        }),
    )?;
    let body = created(
        &mut session,
        "text.create",
        json!({
            "text": "Créé, modifié, sauvegardé et rouvert sans interface.",
            "x": 48.0, "y": 300.0, "parent": frame,
            "name": "Body", "props": { "fontSize": 16.0, "fill": "#334155" }
        }),
    )?;

    session.execute("node.set", &json!({ "id": card, "props": { "x": 56.0 } }))?;
    session.execute("fill.set", &json!({ "ids": [card], "color": "#1D4ED8" }))?;
    session.execute("file.rename", &json!({ "name": "MIRACraft POC" }))?;

    let doc_path = out.join("miracraft-poc.figcraft");
    let children_at_save = {
        let doc = session.doc()?;
        figcraft_format::save_file(doc, &doc_path, None)?;
        doc.node(frame).map(|node| node.children.len()).unwrap_or(0)
    };

    let (doc, notes) = figcraft_format::load_file(&doc_path)?;
    let reopened = Session::with_document(doc);
    let doc = reopened.doc()?;
    let page = *doc.pages.first().ok_or("document rouvert sans page")?;
    let frame = node_named(doc, page, "MIRACraft POC")?;
    let card = node_named(doc, page, "Card")?;
    let reopened_children = doc.node(frame).map(|node| node.children.len()).unwrap_or(0);
    let card_json = {
        let node = doc.node(card).ok_or("Card absente")?;
        json!({
            "name": node.name,
            "width": node.width,
            "height": node.height,
            "fills": node.fills,
            "transform": node.transform,
        })
    };
    let reopened_text = [title, body]
        .iter()
        .map(|id| doc.node(*id).map(|node| (node.name.clone(), node.width)))
        .collect::<Vec<_>>();
    let bounds = doc.page_content_bounds(page).ok_or("page vide : rien à rendre")?;

    let scale = 2.0;
    let view = figcraft_render::View {
        origin: (bounds.x0, bounds.y0),
        scale,
        width: (bounds.width() * scale).ceil().max(1.0) as u32,
        height: (bounds.height() * scale).ceil().max(1.0) as u32,
    };
    let pixmap = figcraft_render::render_view(doc, page, &view, &Default::default())
        .ok_or("rendu PNG impossible")?;
    let png = figcraft_render::encode_export(&pixmap, ExportFormat::Png, doc.color_profile)?;

    let svg = figcraft_svg::try_export_svg(doc, &[frame], &figcraft_svg::SvgOptions::default())?;
    let (pdf, pdf_pages) =
        figcraft_engine::cmd::file::frames_pdf(doc, page, &PrintSettings::default())?;

    let png_path = out.join("miracraft-poc.png");
    let svg_path = out.join("miracraft-poc.svg");
    let pdf_path = out.join("miracraft-poc.pdf");
    std::fs::write(&png_path, &png)?;
    std::fs::write(&svg_path, svg.as_bytes())?;
    std::fs::write(&pdf_path, &pdf)?;

    println!(
        "{}",
        serde_json::to_string_pretty(&json!({
            "document": doc_path.display().to_string(),
            "document_bytes": std::fs::metadata(&doc_path)?.len(),
            "pages": doc.pages.len(),
            "frame_id": frame,
            "card_id": card,
            "title_id": title,
            "body_id": body,
            "frame_children_at_save": children_at_save,
            "reopened_frame_children": reopened_children,
            "reopened_text": reopened_text,
            "reopen_notes": notes,
            "card": card_json,
            "png": png_path.display().to_string(),
            "png_bytes": png.len(),
            "png_width": pixmap.width(),
            "png_height": pixmap.height(),
            "svg": svg_path.display().to_string(),
            "svg_bytes": svg.len(),
            "pdf": pdf_path.display().to_string(),
            "pdf_bytes": pdf.len(),
            "pdf_pages": pdf_pages,
        }))?
    );
    Ok(())
}
