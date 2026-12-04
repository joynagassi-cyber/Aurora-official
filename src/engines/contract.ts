import { z } from 'zod';

/** Contrat MiraEngineGateway. Voir docs/miracraft/integration/engine-gateway.md. */
export const CONTRACT_VERSION = '1.0.0';

export const EngineIdSchema = z.enum(['figcraft', 'photocraft', 'vectorcraft']);
export type EngineId = z.infer<typeof EngineIdSchema>;

export const OPERATIONS = [
  'create_document',
  'open_document',
  'execute_command',
  'inspect_document',
  'render_preview',
  'import_asset',
  'export_asset',
  'undo',
  'redo',
] as const;
export const OperationSchema = z.enum(OPERATIONS);
export type Operation = z.infer<typeof OperationSchema>;

export const ERROR_CODES = [
  'UNSUPPORTED_OPERATION',
  'INVALID_REQUEST',
  'INVALID_DOCUMENT',
  'VALIDATION_FAILED',
  'CONFLICT',
  'NOT_FOUND',
  'RESOURCE_LIMIT',
  'ENGINE_UNAVAILABLE',
  'INTERNAL',
] as const;
export const ErrorCodeSchema = z.enum(ERROR_CODES);
export type ErrorCode = z.infer<typeof ErrorCodeSchema>;

/** Seuls ces codes autorisent une nouvelle tentative sans intervention humaine. */
export const RETRIABLE_ERROR_CODES: ReadonlySet<ErrorCode> = new Set<ErrorCode>([
  'CONFLICT',
  'RESOURCE_LIMIT',
  'ENGINE_UNAVAILABLE',
]);

const SemverSchema = z
  .string()
  .regex(/^\d+\.\d+\.\d+$/, 'contractVersion doit être au format majeur.mineur.patch');

const IdentifierSchema = z
  .string()
  .min(3)
  .max(120)
  .regex(/^[A-Za-z0-9_.:-]+$/, 'identifiant invalide');

const Sha256Schema = z.string().regex(/^[0-9a-f]{64}$/, 'sha256 attendu en hexadécimal minuscule');

const HexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'couleur attendue au format #rrggbb');

export const DocumentPathSchema = z
  .string()
  .min(1)
  .max(240)
  .regex(/^[a-z0-9._-]+(\/[a-z0-9._-]+)*$/, 'chemin relatif normalisé attendu')
  .refine((value) => !value.split('/').includes('..'), 'chemin remontant interdit');

export const BlobRefSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('base64'),
    mimeType: z.string().min(1).max(120),
    data: z.string().min(1),
    sha256: Sha256Schema.optional(),
    bytes: z.number().int().positive().optional(),
  }),
  z.object({
    kind: z.literal('project-path'),
    mimeType: z.string().min(1).max(120),
    path: DocumentPathSchema,
    sha256: Sha256Schema,
    bytes: z.number().int().positive(),
  }),
]);
export type BlobRef = z.infer<typeof BlobRefSchema>;

const ProvenanceSchema = z.object({
  origin: z.enum(['user', 'generated', 'derived', 'imported']),
  attribution: z.string().max(400).optional(),
  license: z.string().max(120).optional(),
});

const requestBase = {
  contractVersion: SemverSchema,
  requestId: IdentifierSchema,
  engine: EngineIdSchema,
  expectedRevision: z.number().int().nonnegative().optional(),
  idempotencyKey: z.string().min(8).max(128).optional(),
};

export const CreateDocumentRequestSchema = z.object({
  ...requestBase,
  operation: z.literal('create_document'),
  documentId: IdentifierSchema.optional(),
  payload: z.object({
    title: z.string().min(1).max(160),
    width: z.number().positive().max(100_000),
    height: z.number().positive().max(100_000),
    unit: z.enum(['px', 'mm']),
    colorProfile: z.string().min(1).max(60),
    template: z.string().min(1).max(120).optional(),
  }),
});

export const OpenDocumentRequestSchema = z.object({
  ...requestBase,
  operation: z.literal('open_document'),
  documentId: IdentifierSchema,
  payload: z.object({
    blob: BlobRefSchema,
    expectedSchemaVersion: z.string().min(1).max(40).optional(),
  }),
});

export const ExecuteCommandRequestSchema = z.object({
  ...requestBase,
  operation: z.literal('execute_command'),
  documentId: IdentifierSchema,
  payload: z.object({
    commandId: z.string().min(1).max(120),
    params: z.record(z.unknown()).default({}),
    undoGroup: z.string().min(1).max(120).optional(),
  }),
});

export const InspectDocumentRequestSchema = z.object({
  ...requestBase,
  operation: z.literal('inspect_document'),
  documentId: IdentifierSchema,
  payload: z.object({
    view: z.enum(['summary', 'tree', 'selection']),
    nodeIds: z.array(IdentifierSchema).max(500).optional(),
    depth: z.number().int().min(1).max(32).optional(),
  }),
});

export const RenderPreviewRequestSchema = z.object({
  ...requestBase,
  operation: z.literal('render_preview'),
  documentId: IdentifierSchema,
  payload: z.object({
    maxWidth: z.number().int().min(1).max(8192),
    maxHeight: z.number().int().min(1).max(8192),
    format: z.enum(['png', 'webp', 'jpeg']),
    background: HexColorSchema.optional(),
  }),
});

export const ImportAssetRequestSchema = z.object({
  ...requestBase,
  operation: z.literal('import_asset'),
  documentId: IdentifierSchema.optional(),
  payload: z.object({
    kind: z.enum(['image', 'svg', 'font']),
    name: z.string().min(1).max(160),
    mimeType: z.string().min(1).max(120),
    blob: BlobRefSchema,
    provenance: ProvenanceSchema.optional(),
  }),
});

export const ExportAssetRequestSchema = z.object({
  ...requestBase,
  operation: z.literal('export_asset'),
  documentId: IdentifierSchema,
  payload: z.object({
    format: z.enum(['png', 'webp', 'jpeg', 'svg', 'pdf', 'figcraft']),
    scale: z.number().min(0.05).max(8).optional(),
    quality: z.number().int().min(1).max(100).optional(),
    colorProfile: z.string().min(1).max(60).optional(),
    pages: z.array(z.number().int().positive()).max(200).optional(),
  }),
});

export const UndoRequestSchema = z.object({
  ...requestBase,
  operation: z.literal('undo'),
  documentId: IdentifierSchema,
  payload: z.object({ steps: z.number().int().min(1).max(100).default(1) }),
});

export const RedoRequestSchema = z.object({
  ...requestBase,
  operation: z.literal('redo'),
  documentId: IdentifierSchema,
  payload: z.object({ steps: z.number().int().min(1).max(100).default(1) }),
});

export const GatewayRequestSchema = z.discriminatedUnion('operation', [
  CreateDocumentRequestSchema,
  OpenDocumentRequestSchema,
  ExecuteCommandRequestSchema,
  InspectDocumentRequestSchema,
  RenderPreviewRequestSchema,
  ImportAssetRequestSchema,
  ExportAssetRequestSchema,
  UndoRequestSchema,
  RedoRequestSchema,
]);
export type GatewayRequest = z.infer<typeof GatewayRequestSchema>;

export const GatewayErrorSchema = z.object({
  code: ErrorCodeSchema,
  message: z.string().min(1).max(2000),
  retriable: z.boolean(),
  details: z.record(z.unknown()).optional(),
});
export type GatewayError = z.infer<typeof GatewayErrorSchema>;

const responseBase = {
  contractVersion: SemverSchema,
  requestId: IdentifierSchema,
  engine: EngineIdSchema,
  operation: OperationSchema,
  warnings: z.array(z.string().max(500)).default([]),
};

export const GatewaySuccessResponseSchema = z.object({
  ...responseBase,
  status: z.literal('ok'),
  result: z.record(z.unknown()),
});

export const GatewayFailureResponseSchema = z.object({
  ...responseBase,
  status: z.literal('error'),
  error: GatewayErrorSchema,
});

export const GatewayResponseSchema = z.discriminatedUnion('status', [
  GatewaySuccessResponseSchema,
  GatewayFailureResponseSchema,
]);
export type GatewayResponse = z.infer<typeof GatewayResponseSchema>;

export const CapabilitySchema = z.object({
  id: z.string().min(1).max(120),
  version: z.number().int().positive(),
  risk: z.enum(['low', 'medium', 'high']),
  undoable: z.boolean(),
});
export type Capability = z.infer<typeof CapabilitySchema>;

export const EngineDescriptorSchema = z.object({
  engine: EngineIdSchema,
  engineVersion: z.string().min(1).max(40),
  commit: z.string().min(7).max(40),
  contractVersion: SemverSchema,
  documentTypes: z.array(z.string().min(1).max(80)).min(1),
  formats: z.object({
    import: z.array(z.string().min(1).max(20)),
    export: z.array(z.string().min(1).max(20)),
  }),
  capabilities: z.array(CapabilitySchema).min(1),
  limits: z.object({
    maxDocumentBytes: z.number().int().positive(),
    maxPreviewEdge: z.number().int().positive(),
    maxCommandsPerBatch: z.number().int().positive(),
  }),
});
export type EngineDescriptor = z.infer<typeof EngineDescriptorSchema>;

export function parseContractVersion(version: string): { major: number; minor: number; patch: number } {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match) throw new Error(`version de contrat invalide : ${version}`);
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]) };
}

/**
 * Toute mineure additive d'une même majeure est acceptée ; une majeure inconnue
 * est refusée (GW-001). Les champs inconnus sont préservés par le conteneur.
 */
export function isContractVersionCompatible(
  version: string,
  supported: string = CONTRACT_VERSION,
): boolean {
  try {
    return parseContractVersion(version).major === parseContractVersion(supported).major;
  } catch {
    return false;
  }
}

export function parseGatewayRequest(input: unknown): GatewayRequest {
  const request = GatewayRequestSchema.parse(input);
  if (!isContractVersionCompatible(request.contractVersion)) {
    throw new Error(`majeure de contrat non supportée : ${request.contractVersion}`);
  }
  return request;
}

export function parseGatewayResponse(input: unknown): GatewayResponse {
  return GatewayResponseSchema.parse(input);
}

export function buildOkResponse(
  request: GatewayRequest,
  result: Record<string, unknown>,
  warnings: string[] = [],
): GatewayResponse {
  return parseGatewayResponse({
    contractVersion: CONTRACT_VERSION,
    requestId: request.requestId,
    engine: request.engine,
    operation: request.operation,
    status: 'ok',
    result,
    warnings,
  });
}

export function buildErrorResponse(
  request: Pick<GatewayRequest, 'requestId' | 'engine' | 'operation'>,
  code: ErrorCode,
  message: string,
  details?: Record<string, unknown>,
): GatewayResponse {
  return parseGatewayResponse({
    contractVersion: CONTRACT_VERSION,
    requestId: request.requestId,
    engine: request.engine,
    operation: request.operation,
    status: 'error',
    error: { code, message, retriable: RETRIABLE_ERROR_CODES.has(code), details },
    warnings: [],
  });
}

/** Refuse un descripteur qui exposerait deux fois la même capacité. */
export function parseEngineDescriptor(input: unknown): EngineDescriptor {
  const descriptor = EngineDescriptorSchema.parse(input);
  const seen = new Set<string>();
  for (const capability of descriptor.capabilities) {
    if (seen.has(capability.id)) {
      throw new Error(`capacité dupliquée : ${capability.id}`);
    }
    seen.add(capability.id);
  }
  if (!isContractVersionCompatible(descriptor.contractVersion)) {
    throw new Error(`majeure de contrat non supportée : ${descriptor.contractVersion}`);
  }
  return descriptor;
}
