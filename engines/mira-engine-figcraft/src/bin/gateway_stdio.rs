//! Binaire JSON lignes : une requête par ligne sur stdin, une réponse par ligne sur stdout.
//! `--describe` imprime la découverte de capacités et sort.

use std::io::{self, BufRead, Write};

use mira_engine_figcraft::Gateway;
use serde_json::{Value, json};

fn main() {
    let mut gateway = Gateway::new();
    if std::env::args().any(|arg| arg == "--describe") {
        let descriptor = serde_json::to_string_pretty(&gateway.descriptor()).unwrap_or_default();
        println!("{descriptor}");
        return;
    }

    let stdin = io::stdin();
    let mut stdout = io::stdout();
    for line in stdin.lock().lines() {
        let Ok(line) = line else { break };
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        let response = match serde_json::from_str::<Value>(trimmed) {
            Ok(Value::Object(map)) if map.get("method").and_then(Value::as_str) == Some("describe") => {
                gateway.descriptor()
            }
            Ok(request) => gateway.handle(&request),
            Err(error) => json!({
                "contractVersion": mira_engine_figcraft::contract::CONTRACT_VERSION,
                "requestId": "unknown-request",
                "engine": "figcraft",
                "operation": "create_document",
                "status": "error",
                "error": { "code": "INVALID_REQUEST", "message": format!("JSON invalide : {error}"), "retriable": false },
                "warnings": [],
            }),
        };
        if writeln!(stdout, "{}", serde_json::to_string(&response).unwrap_or_default()).is_err() {
            break;
        }
        let _ = stdout.flush();
    }
}
