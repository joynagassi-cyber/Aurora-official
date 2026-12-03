# MIRACraft — Sources techniques primaires v1.7

**Consultation :** 3 décembre 2026.  
**Usage :** sources pour confirmer statuts, limitations, licences et interfaces. Les versions et licences sont à revérifier au verrouillage de dépendance.

## Supabase — changelog et CLI

- Supabase Changelog : https://supabase.com/changelog.md
- CLI config formats ; `config.jsonc` / version CLI : https://supabase.com/docs/guides/local-development/cli/config-formats
- CLI config validation/convert : https://supabase.com/docs/reference/cli/supabase-config
- Gestion config/secrets : https://supabase.com/docs/guides/local-development/managing-config

## Supabase — backend, sécurité et données

- Edge Functions limits : https://supabase.com/docs/guides/functions/limits
- Secure Data / Data API : https://supabase.com/docs/guides/database/secure-data
- Publishable/secret API key migration and `@supabase/server` Edge auth modes : https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- Edge Functions limits : https://supabase.com/docs/guides/functions/limits
- Row Level Security : https://supabase.com/docs/guides/database/postgres/row-level-security
- User metadata and claims : https://supabase.com/docs/guides/auth/users
- Storage Access Control / upsert policies : https://supabase.com/docs/guides/storage/security/access-control
- Realtime Broadcast / Postgres Changes : https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- Realtime authorization : https://supabase.com/docs/guides/realtime/authorization
- Queues overview : https://supabase.com/docs/guides/queues
- PGMQ : https://supabase.com/docs/guides/queues/pgmq

## Supabase — Storage

- S3 compatibility and versioning semantics : https://supabase.com/docs/guides/storage/s3/compatibility
- Object versioning (Public Alpha) : https://supabase.com/docs/guides/storage/buckets/object-versioning
- Resumable TUS uploads : https://supabase.com/docs/guides/storage/uploads/resumable-uploads
- Serving assets / signed URLs : https://supabase.com/docs/guides/storage/serving/downloads
- Smart CDN and signed URL cache behavior : https://supabase.com/docs/guides/storage/cdn/smart-cdn
- URL signing keys : https://supabase.com/docs/guides/storage/security/signing-keys

## Graphic — Skia, CanvasKit, vector geometry and raster

- CanvasKit overview : https://docs.skia.org/docs/user/modules/canvaskit/
- CanvasKit quickstart / WebGL / WASM object lifecycle : https://skia.org/docs/user/modules/quickstart/
- Skia PathOps C++ header : https://github.com/google/skia/blob/main/include/pathops/SkPathOps.h
- SkSL : https://docs.skia.org/docs/user/sksl/
- Paper.js PathItem boolean operations : https://paperjs.org/reference/pathitem/
- Paper.js license : https://paperjs.org/license/
- Fabric.js repository : https://github.com/fabricjs/fabric.js
- PixiJS v8 renderer status : https://pixijs.com/8.x/guides/components/renderers
- libvips : https://www.libvips.org/
- Sharp : https://sharp.pixelplumbing.com/

## Animation / video / subject segmentation

- FFmpeg legal and licensing notes : https://ffmpeg.org/legal.html
- WebCodecs API and muxing/demuxing limits : https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API
- Mediabunny README and license : https://github.com/Vanilagy/mediabunny
- Mediabunny supported formats/codecs : https://mediabunny.dev/guide/supported-formats-and-codecs
- OpenTimelineIO : https://github.com/AcademySoftwareFoundation/OpenTimelineIO
- ML Kit Subject Segmentation Android : https://developers.google.com/ml-kit/vision/subject-segmentation/android

## Product Design / documents

- Penpot architecture : https://help.penpot.app/technical-guide/developer/architecture/
- Penpot repository and license : https://github.com/penpot/penpot
- React Flow : https://reactflow.dev/
- xyflow repository : https://github.com/xyflow/xyflow
- PptxGenJS : https://github.com/gitbrent/PptxGenJS

## Plateformes

- Capacitor documentation : https://capacitorjs.com/docs
- Electron security : https://www.electronjs.org/docs/latest/tutorial/security
- Electron context isolation : https://www.electronjs.org/docs/latest/tutorial/context-isolation

## Corrections de recherche appliquées

- Supabase Object Versioning est actuellement Public Alpha pour les file buckets ; S3 compatibility ne prend pas en charge le versioning. Les deux assertions ne doivent pas être confondues.
- Mediabunny est sous MPL-2.0, pas MIT.
- FFmpeg est LGPL-2.1-or-later par défaut ; les composants/options GPL peuvent changer le statut du build.
- ML Kit Subject Segmentation Android est Beta, unbundled, nécessite Android API 24+ et Google Play services, sans SLA ni garantie de compatibilité.
- WebCodecs ne fournit pas à lui seul le muxing MP4/WebM.
- PixiJS v8 recommande WebGL/WebGL2 pour production ; WebGPU demeure expérimental dans la documentation consultée.
- CLI Supabase 3.4.0+ initialise `config.jsonc`, tandis que les anciens `config.toml` restent supportés.

**Règle :** la source primaire est la documentation ou le fichier LICENCE du tag exact. Les pages marketing, réponses d'IA et anciens catalogues ne prouvent ni l'API ni la licence du binaire effectivement utilisé.

## Supabase API key / Edge Function corrections — 3 December 2026

- New project keys are sent via `apikey`; they are not JWTs. The built-in Edge `verify_jwt` check only understands legacy JWT keys.
- Supabase documents `@supabase/server` with `withSupabase({ auth: 'user' })` for user calls and `auth: 'secret'` for trusted machine calls. `verify_jwt = false` is paired with SDK/handler authentication, never used alone.
- Edge environment variables `SUPABASE_PUBLISHABLE_KEYS` and `SUPABASE_SECRET_KEYS` contain JSON maps keyed by key name.
- Hosted Edge runtime limits: 256 MB memory; 2 s CPU; wall-clock 150 s Free / 400 s paid; 150 s request idle timeout; multithreaded Node packages such as libvips/Sharp unsupported.
- Object versioning is Public Alpha (updated Nov 25, 2026); do not make it MIRACraft's business version source of truth.
- CDN cache TTL and signed-token expiry are separate; signed URL access is not individually revocable.

Primary sources:
- https://supabase.com/docs/guides/getting-started/migrating-to-new-api-keys
- https://supabase.com/docs/guides/functions/limits
- https://supabase.com/docs/guides/storage/buckets/object-versioning
- https://supabase.com/docs/guides/storage/cdn/smart-cdn
- https://supabase.com/docs/guides/storage/serving/downloads
