import type { ProjectBackend, ProjectRow } from './project-store-supabase.ts';

/**
 * Traduction du contrat `ProjectBackend` vers les appels PostgREST et Storage de
 * `@supabase/supabase-js`. Les types sont structurels : le client réel s'y conforme
 * sans que le paquet soit une dépendance de ce module.
 */

type SupabaseError = { code?: string; message: string } | null;
type SupabaseResult<T> = { data: T; error: SupabaseError };

export type SupabaseQueryLike = {
  select(columns?: string): SupabaseQueryLike;
  insert(row: unknown): SupabaseQueryLike;
  update(patch: unknown): SupabaseQueryLike;
  delete(): SupabaseQueryLike;
  eq(column: string, value: unknown): SupabaseQueryLike;
  order(column: string, options?: { ascending?: boolean }): SupabaseQueryLike;
  maybeSingle(): Promise<SupabaseResult<Record<string, unknown> | null>>;
  then: PromiseLike<SupabaseResult<Record<string, unknown>[]>>['then'];
};

export type SupabaseBucketLike = {
  upload(path: string, data: Uint8Array, options?: { upsert?: boolean; contentType?: string }): Promise<{ error: SupabaseError }>;
  download(path: string): Promise<{ data: Blob | null; error: SupabaseError }>;
  remove(paths: string[]): Promise<{ error: SupabaseError }>;
};

export type SupabaseClientLike = {
  from(table: string): SupabaseQueryLike;
  storage: { from(bucket: string): SupabaseBucketLike };
};

export type SupabaseBackendOptions = {
  table?: string;
  bucket?: string;
};

const UNIQUE_VIOLATION = '23505';

export function createSupabaseBackend(client: SupabaseClientLike, options: SupabaseBackendOptions = {}): ProjectBackend {
  const table = options.table ?? 'miracraft_projects';
  const bucket = options.bucket ?? 'miracraft-projects';

  const selectOne = async (projectId: string): Promise<ProjectRow | null> => {
    const { data, error } = await client.from(table).select('*').eq('id', projectId).maybeSingle();
    if (error) throw new Error(`lecture du projet ${projectId} : ${error.message}`);
    return (data as ProjectRow | null) ?? null;
  };

  return {
    selectOne,

    async listAll() {
      const { data, error } = await client
        .from(table)
        .select('id,title,updated_at,revision,object_path,bytes,sha256')
        .order('updated_at', { ascending: false });
      if (error) throw new Error(`liste des projets : ${error.message}`);
      return (data ?? []) as ProjectRow[];
    },

    async insertRow(row) {
      const { data, error } = await client.from(table).insert(row).select('id').maybeSingle();
      if (error) {
        if (error.code === UNIQUE_VIOLATION) return 'conflict';
        throw new Error(`création du projet ${row.id} : ${error.message}`);
      }
      return data ? 'inserted' : 'conflict';
    },

    async updateRow(row, expectedUpdatedAt) {
      const { data, error } = await client
        .from(table)
        .update(row)
        .eq('id', row.id)
        .eq('updated_at', expectedUpdatedAt)
        .select('id')
        .maybeSingle();
      if (error) throw new Error(`mise à jour du projet ${row.id} : ${error.message}`);
      return data ? 'updated' : 'conflict';
    },

    async deleteRow(projectId) {
      const { data, error } = await client.from(table).delete().eq('id', projectId).select('id').maybeSingle();
      if (error) throw new Error(`suppression du projet ${projectId} : ${error.message}`);
      return data !== null;
    },

    async uploadObject(path, bytes) {
      const { error } = await client.storage.from(bucket).upload(path, bytes, { upsert: true, contentType: 'application/zip' });
      if (error) throw new Error(`envoi de ${path} : ${error.message}`);
    },

    async downloadObject(path) {
      const { data, error } = await client.storage.from(bucket).download(path);
      if (error || !data) throw new Error(`lecture de ${path} : ${error?.message ?? 'objet absent'}`);
      return new Uint8Array(await data.arrayBuffer());
    },

    async removeObject(path) {
      const { error } = await client.storage.from(bucket).remove([path]);
      if (error) throw new Error(`suppression de ${path} : ${error.message}`);
    },
  };
}
