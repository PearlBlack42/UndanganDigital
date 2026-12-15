import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { ensureConfiguredSuperAdmin } from '../src/server/auth.js';
import {
  SupabaseBucketBlobStorage,
  SupabaseKvDataRepository,
} from '../src/server/storage/cloudAdapters.js';
import { LocalFileDataRepository } from '../src/server/storage/localFileRepository.js';

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
};

function replaceUrlsDeep<T>(value: T, replacements: Map<string, string>): T {
  if (typeof value === 'string') {
    return (replacements.get(value) ?? value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => replaceUrlsDeep(item, replacements)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = replaceUrlsDeep(v, replacements);
    }
    return out as T;
  }
  return value;
}

async function main() {
  const supabaseUrl = (process.env.SUPABASE_URL || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const tableName = (process.env.SUPABASE_KV_TABLE || 'saas_kv_store').trim();
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'undangan-uploads').trim();

  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      'ERROR: SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY harus diisi di .env sebelum menjalankan migrasi.'
    );
    process.exit(1);
  }

  const dataDir = path.resolve(process.env.DATA_DIR || path.resolve(process.cwd(), 'data'));
  const uploadsRoot = path.resolve(dataDir, 'uploads');

  const localRepo = new LocalFileDataRepository(dataDir);
  const cloudRepo = new SupabaseKvDataRepository(supabaseUrl, serviceRoleKey, tableName);
  const cloudBlob = new SupabaseBucketBlobStorage(supabaseUrl, serviceRoleKey, bucket);

  const localStore = await localRepo.readStore();
  const serialized = JSON.stringify(localStore);
  const matches = [...new Set(serialized.match(/\/uploads\/[^"\\]+/g) || [])];

  console.log(`Ditemukan ${localStore.invitations.length} proyek undangan & ${matches.length} referensi file /uploads/.`);

  const replacements = new Map<string, string>();
  let uploadedCount = 0;

  for (const relUrl of matches) {
    const subPath = relUrl.replace(/^\/uploads\//, '');
    const normalizedSub = path.normalize(subPath).replace(/^(\.\.(\/|\\|$))+/, '');
    const absFile = path.resolve(uploadsRoot, normalizedSub);
    if (!absFile.startsWith(uploadsRoot) || !fs.existsSync(absFile)) {
      console.warn(`  [SKIP] File tidak ditemukan secara lokal: ${relUrl}`);
      continue;
    }

    const ext = path.extname(absFile).toLowerCase();
    const mimeType = MIME_BY_EXT[ext] || 'application/octet-stream';
    const buf = fs.readFileSync(absFile);
    const objectPath = `migrated/${normalizedSub.replace(/\\/g, '/')}`;

    const result = await cloudBlob.uploadObject(objectPath, buf, mimeType);
    if (!result.ok) {
      console.error(`  [FAIL] Gagal upload ${relUrl}: ${result.error}`);
      continue;
    }
    replacements.set(relUrl, result.url);
    uploadedCount += 1;
    console.log(`  [OK] ${relUrl} -> ${result.url}`);
  }

  const migratedStore = replaceUrlsDeep(localStore, replacements);
  await cloudRepo.writeStore(migratedStore);
  await ensureConfiguredSuperAdmin(cloudRepo);

  console.log(
    `\nMigrasi selesai: ${uploadedCount}/${matches.length} media terunggah ke Supabase bucket "${bucket}" & store tersimpan ke tabel "${tableName}".`
  );
}

main().catch((err) => {
  console.error('Migrasi gagal:', err instanceof Error ? err.message : err);
  process.exit(1);
});
