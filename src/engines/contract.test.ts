import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTRACT_VERSION,
  buildErrorResponse,
  buildOkResponse,
  isContractVersionCompatible,
  parseEngineDescriptor,
  parseGatewayRequest,
  parseGatewayResponse,
} from './contract.ts';

const sha = 'a'.repeat(64);

function createRequest(overrides: Record<string, unknown> = {}) {
  return {
    contractVersion: CONTRACT_VERSION,
    requestId: 'req_01J8Z4K2',
    engine: 'figcraft',
    operation: 'create_document',
    payload: {
      title: 'Affiche concert',
      width: 210,
      height: 297,
      unit: 'mm',
      colorProfile: 'srgb',
    },
    ...overrides,
  };
}

test('accepts a valid create_document request', () => {
  const request = parseGatewayRequest(createRequest());
  assert.equal(request.operation, 'create_document');
  assert.equal(request.engine, 'figcraft');
});

test('applies the default undo step on redo', () => {
  const request = parseGatewayRequest({
    contractVersion: CONTRACT_VERSION,
    requestId: 'req_01J8Z4K3',
    engine: 'figcraft',
    operation: 'redo',
    documentId: 'doc_01J8Z4K2',
    payload: {},
  });
  assert.equal(request.operation, 'redo');
  if (request.operation === 'redo') assert.equal(request.payload.steps, 1);
});

test('rejects an unknown major contract version (GW-001)', () => {
  assert.throws(() => parseGatewayRequest(createRequest({ contractVersion: '2.0.0' })), /majeure de contrat/);
  assert.equal(isContractVersionCompatible('1.4.0'), true);
  assert.equal(isContractVersionCompatible('2.0.0'), false);
  assert.equal(isContractVersionCompatible('1.0'), false);
});

test('rejects an envelope without requestId', () => {
  const request = createRequest();
  delete (request as Record<string, unknown>).requestId;
  assert.throws(() => parseGatewayRequest(request));
});

test('rejects a command without commandId', () => {
  assert.throws(() =>
    parseGatewayRequest({
      contractVersion: CONTRACT_VERSION,
      requestId: 'req_01J8Z4K4',
      engine: 'figcraft',
      operation: 'execute_command',
      documentId: 'doc_01J8Z4K2',
      payload: { params: {} },
    }),
  );
});

test('rejects a preview larger than the engine limit', () => {
  assert.throws(() =>
    parseGatewayRequest({
      contractVersion: CONTRACT_VERSION,
      requestId: 'req_01J8Z4K5',
      engine: 'figcraft',
      operation: 'render_preview',
      documentId: 'doc_01J8Z4K2',
      payload: { maxWidth: 9000, maxHeight: 800, format: 'png' },
    }),
  );
});

test('rejects a blob path that escapes the project root', () => {
  assert.throws(() =>
    parseGatewayRequest({
      contractVersion: CONTRACT_VERSION,
      requestId: 'req_01J8Z4K6',
      engine: 'photocraft',
      operation: 'open_document',
      documentId: 'doc_raster_01',
      payload: {
        blob: {
          kind: 'project-path',
          mimeType: 'application/octet-stream',
          path: '../secrets.pcraft',
          sha256: sha,
          bytes: 10,
        },
      },
    }),
  );
});

test('marks only documented errors as retriable', () => {
  const request = parseGatewayRequest(createRequest());
  const conflict = buildErrorResponse(request, 'CONFLICT', 'révision obsolète');
  assert.equal(conflict.status, 'error');
  if (conflict.status === 'error') assert.equal(conflict.error.retriable, true);

  const invalid = buildErrorResponse(request, 'VALIDATION_FAILED', 'commande refusée');
  if (invalid.status === 'error') assert.equal(invalid.error.retriable, false);
});

test('echoes the requestId on an ok response', () => {
  const request = parseGatewayRequest(createRequest());
  const response = buildOkResponse(request, { documentId: 'doc_01J8Z4K2', documentRevision: 0 });
  assert.equal(response.requestId, request.requestId);
  assert.equal(response.contractVersion, CONTRACT_VERSION);
  assert.deepEqual(parseGatewayResponse(response), response);
});

test('rejects a response without a result payload', () => {
  assert.throws(() =>
    parseGatewayResponse({
      contractVersion: CONTRACT_VERSION,
      requestId: 'req_01J8Z4K2',
      engine: 'figcraft',
      operation: 'create_document',
      status: 'ok',
      warnings: [],
    }),
  );
});

const descriptor = {
  engine: 'figcraft',
  engineVersion: '0.19.0',
  commit: '113ad665e38b',
  contractVersion: CONTRACT_VERSION,
  documentTypes: ['figcraft.composition'],
  formats: { import: ['png', 'svg'], export: ['png', 'svg', 'pdf'] },
  capabilities: [{ id: 'text.create', version: 1, risk: 'low', undoable: true }],
  limits: { maxDocumentBytes: 268435456, maxPreviewEdge: 4096, maxCommandsPerBatch: 500 },
};

test('accepts a valid engine descriptor', () => {
  const parsed = parseEngineDescriptor(descriptor);
  assert.equal(parsed.capabilities.length, 1);
});

test('rejects a descriptor with a duplicated capability', () => {
  assert.throws(
    () =>
      parseEngineDescriptor({
        ...descriptor,
        capabilities: [
          { id: 'text.create', version: 1, risk: 'low', undoable: true },
          { id: 'text.create', version: 2, risk: 'low', undoable: true },
        ],
      }),
    /capacité dupliquée/,
  );
});

test('rejects a descriptor with an unknown major', () => {
  assert.throws(() => parseEngineDescriptor({ ...descriptor, contractVersion: '3.1.0' }), /majeure de contrat/);
});
