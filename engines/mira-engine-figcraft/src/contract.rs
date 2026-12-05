//! Enveloppe, codes d'erreur et réponses du contrat MiraEngineGateway 1.0.0.
//! Spécification : `docs/miracraft/integration/engine-gateway.md`.

use serde_json::{Map, Value, json};

pub const CONTRACT_VERSION: &str = "1.0.0";
pub const CONTRACT_MAJOR: u64 = 1;
pub const ENGINE: &str = "figcraft";
pub const ENGINE_VERSION: &str = "0.19.0";
pub const ENGINE_COMMIT: &str = "113ad665e38b";

pub const MAX_DOCUMENT_BYTES: u64 = 268_435_456;
pub const MAX_PREVIEW_EDGE: u32 = 4096;
pub const MAX_COMMANDS_PER_BATCH: u32 = 500;

pub const OPERATIONS: [&str; 9] = [
    "create_document",
    "open_document",
    "execute_command",
    "inspect_document",
    "render_preview",
    "import_asset",
    "export_asset",
    "undo",
    "redo",
];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ErrorCode {
    UnsupportedOperation,
    InvalidRequest,
    InvalidDocument,
    ValidationFailed,
    Conflict,
    NotFound,
    ResourceLimit,
    EngineUnavailable,
    Internal,
}

impl ErrorCode {
    pub fn as_str(self) -> &'static str {
        match self {
            ErrorCode::UnsupportedOperation => "UNSUPPORTED_OPERATION",
            ErrorCode::InvalidRequest => "INVALID_REQUEST",
            ErrorCode::InvalidDocument => "INVALID_DOCUMENT",
            ErrorCode::ValidationFailed => "VALIDATION_FAILED",
            ErrorCode::Conflict => "CONFLICT",
            ErrorCode::NotFound => "NOT_FOUND",
            ErrorCode::ResourceLimit => "RESOURCE_LIMIT",
            ErrorCode::EngineUnavailable => "ENGINE_UNAVAILABLE",
            ErrorCode::Internal => "INTERNAL",
        }
    }

    pub fn retriable(self) -> bool {
        matches!(
            self,
            ErrorCode::Conflict | ErrorCode::ResourceLimit | ErrorCode::EngineUnavailable
        )
    }
}

#[derive(Debug)]
pub struct GatewayError {
    pub code: ErrorCode,
    pub message: String,
    pub details: Option<Value>,
}

impl GatewayError {
    pub fn new(code: ErrorCode, message: impl Into<String>) -> Self {
        GatewayError { code, message: message.into(), details: None }
    }

    pub fn with_details(mut self, details: Value) -> Self {
        self.details = Some(details);
        self
    }
}

impl std::fmt::Display for GatewayError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{}: {}", self.code.as_str(), self.message)
    }
}

pub type Result<T> = std::result::Result<T, GatewayError>;

#[derive(Debug)]
pub struct Envelope {
    pub request_id: String,
    pub operation: String,
    pub document_id: Option<String>,
    pub expected_revision: Option<u64>,
    pub idempotency_key: Option<String>,
    pub payload: Map<String, Value>,
}

/// Valide l'enveloppe. Une majeure de contrat inconnue est refusée (GW-001).
pub fn parse_envelope(input: &Value) -> Result<Envelope> {
    let map = object(input, "requête")?;

    let version = str_field(map, "contractVersion")?;
    let major = parse_semver(version)?;
    if major != CONTRACT_MAJOR {
        return Err(GatewayError::new(
            ErrorCode::InvalidRequest,
            format!("majeure de contrat non supportée : {version}"),
        )
        .with_details(json!({ "supported": CONTRACT_VERSION })));
    }

    let request_id = str_field(map, "requestId")?;
    if !is_identifier(request_id) {
        return Err(GatewayError::new(
            ErrorCode::InvalidRequest,
            "requestId invalide : 3 à 120 caractères parmi A-Z a-z 0-9 _ . : -",
        ));
    }

    let engine = str_field(map, "engine")?;
    if engine != ENGINE {
        return Err(GatewayError::new(
            ErrorCode::InvalidRequest,
            format!("ce gateway ne sert que le moteur `{ENGINE}`, pas `{engine}`"),
        ));
    }

    let operation = str_field(map, "operation")?;
    if !OPERATIONS.contains(&operation) {
        return Err(GatewayError::new(
            ErrorCode::UnsupportedOperation,
            format!("opération inconnue : {operation}"),
        ));
    }

    let document_id = match map.get("documentId") {
        None | Some(Value::Null) => None,
        Some(value) => {
            let id = value
                .as_str()
                .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, "documentId doit être une chaîne"))?;
            if !is_identifier(id) {
                return Err(GatewayError::new(ErrorCode::InvalidRequest, "documentId invalide"));
            }
            Some(id.to_string())
        }
    };

    if document_id.is_none() && operation != "create_document" && operation != "import_asset" {
        return Err(GatewayError::new(
            ErrorCode::InvalidRequest,
            format!("documentId est requis pour `{operation}`"),
        ));
    }

    let expected_revision = opt_u64_field(map, "expectedRevision")?;

    let idempotency_key = match map.get("idempotencyKey") {
        None | Some(Value::Null) => None,
        Some(value) => {
            let key = value
                .as_str()
                .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, "idempotencyKey doit être une chaîne"))?;
            if key.len() < 8 || key.len() > 128 {
                return Err(GatewayError::new(
                    ErrorCode::InvalidRequest,
                    "idempotencyKey doit faire 8 à 128 caractères",
                ));
            }
            Some(key.to_string())
        }
    };

    let payload = match map.get("payload") {
        None | Some(Value::Null) => Map::new(),
        Some(value) => object(value, "payload")?.clone(),
    };

    Ok(Envelope {
        request_id: request_id.to_string(),
        operation: operation.to_string(),
        document_id,
        expected_revision,
        idempotency_key,
        payload,
    })
}

pub fn ok_response(request_id: &str, operation: &str, result: Value, warnings: &[String]) -> Value {
    json!({
        "contractVersion": CONTRACT_VERSION,
        "requestId": request_id,
        "engine": ENGINE,
        "operation": operation,
        "status": "ok",
        "result": result,
        "warnings": warnings,
    })
}

pub fn error_response(request_id: &str, operation: &str, error: &GatewayError) -> Value {
    let mut body = json!({
        "contractVersion": CONTRACT_VERSION,
        "requestId": request_id,
        "engine": ENGINE,
        "operation": operation,
        "status": "error",
        "error": {
            "code": error.code.as_str(),
            "message": error.message,
            "retriable": error.code.retriable(),
        },
        "warnings": [],
    });
    if let Some(details) = &error.details {
        body["error"]["details"] = details.clone();
    }
    body
}

/// `requestId` et `operation` à renvoyer même quand l'enveloppe est refusée.
pub fn best_effort(input: &Value) -> (String, String) {
    let map = input.as_object();
    let request_id = map
        .and_then(|m| m.get("requestId"))
        .and_then(Value::as_str)
        .filter(|id| is_identifier(id))
        .unwrap_or("unknown-request")
        .to_string();
    let operation = map
        .and_then(|m| m.get("operation"))
        .and_then(Value::as_str)
        .filter(|op| OPERATIONS.contains(op))
        .unwrap_or("create_document")
        .to_string();
    (request_id, operation)
}

pub fn is_identifier(value: &str) -> bool {
    (3..=120).contains(&value.len())
        && value.bytes().all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'.' | b':' | b'-'))
}

fn parse_semver(value: &str) -> Result<u64> {
    let parts: Vec<&str> = value.split('.').collect();
    if parts.len() != 3 {
        return Err(GatewayError::new(
            ErrorCode::InvalidRequest,
            format!("contractVersion doit être au format majeur.mineur.patch : {value}"),
        ));
    }
    parts[0]
        .parse::<u64>()
        .map_err(|_| GatewayError::new(ErrorCode::InvalidRequest, format!("contractVersion invalide : {value}")))
}

pub fn object<'a>(value: &'a Value, what: &str) -> Result<&'a Map<String, Value>> {
    value
        .as_object()
        .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, format!("{what} doit être un objet JSON")))
}

pub fn str_field<'a>(map: &'a Map<String, Value>, key: &str) -> Result<&'a str> {
    map.get(key)
        .and_then(Value::as_str)
        .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, format!("`{key}` est requis et doit être une chaîne")))
}

pub fn opt_str<'a>(map: &'a Map<String, Value>, key: &str) -> Result<Option<&'a str>> {
    match map.get(key) {
        None | Some(Value::Null) => Ok(None),
        Some(value) => value
            .as_str()
            .map(Some)
            .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, format!("`{key}` doit être une chaîne"))),
    }
}

pub fn f64_field(map: &Map<String, Value>, key: &str) -> Result<f64> {
    map.get(key)
        .and_then(Value::as_f64)
        .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, format!("`{key}` est requis et doit être un nombre")))
}

pub fn opt_f64(map: &Map<String, Value>, key: &str) -> Result<Option<f64>> {
    match map.get(key) {
        None | Some(Value::Null) => Ok(None),
        Some(value) => value
            .as_f64()
            .map(Some)
            .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, format!("`{key}` doit être un nombre"))),
    }
}

pub fn opt_u64_field(map: &Map<String, Value>, key: &str) -> Result<Option<u64>> {
    match map.get(key) {
        None | Some(Value::Null) => Ok(None),
        Some(value) => value
            .as_u64()
            .map(Some)
            .ok_or_else(|| GatewayError::new(ErrorCode::InvalidRequest, format!("`{key}` doit être un entier positif"))),
    }
}

pub fn opt_u32(map: &Map<String, Value>, key: &str) -> Result<Option<u32>> {
    opt_u64_field(map, key).map(|value| value.map(|v| v.min(u32::MAX as u64) as u32))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn envelope(extra: Value) -> Value {
        let mut base = json!({
            "contractVersion": "1.0.0",
            "requestId": "req_test_001",
            "engine": "figcraft",
            "operation": "create_document",
            "payload": { "title": "t", "width": 10, "height": 10, "unit": "px", "colorProfile": "srgb" }
        });
        for (key, value) in extra.as_object().unwrap() {
            base[key] = value.clone();
        }
        base
    }

    #[test]
    fn accepts_unknown_minor() {
        assert!(parse_envelope(&envelope(json!({ "contractVersion": "1.7.3" }))).is_ok());
    }

    #[test]
    fn rejects_unknown_major() {
        let error = parse_envelope(&envelope(json!({ "contractVersion": "2.0.0" }))).unwrap_err();
        assert_eq!(error.code, ErrorCode::InvalidRequest);
    }

    #[test]
    fn rejects_unknown_operation() {
        let error = parse_envelope(&envelope(json!({ "operation": "explode" }))).unwrap_err();
        assert_eq!(error.code, ErrorCode::UnsupportedOperation);
    }

    #[test]
    fn requires_document_id_outside_create() {
        let error = parse_envelope(&envelope(json!({ "operation": "undo" }))).unwrap_err();
        assert_eq!(error.code, ErrorCode::InvalidRequest);
    }

    #[test]
    fn rejects_foreign_engine() {
        let error = parse_envelope(&envelope(json!({ "engine": "photocraft" }))).unwrap_err();
        assert_eq!(error.code, ErrorCode::InvalidRequest);
    }

    #[test]
    fn retriable_codes_match_contract() {
        for code in [ErrorCode::Conflict, ErrorCode::ResourceLimit, ErrorCode::EngineUnavailable] {
            assert!(code.retriable());
        }
        for code in [ErrorCode::InvalidRequest, ErrorCode::ValidationFailed, ErrorCode::NotFound] {
            assert!(!code.retriable());
        }
    }
}
