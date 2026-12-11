import { readFile, writeFile } from 'node:fs/promises';

const databaseName = String(process.env.D1_DATABASE_NAME || '').trim();
const databaseId = String(process.env.D1_DATABASE_ID || '').trim();

if (!databaseName || !databaseId) {
  console.error(
    'Konfigurasi D1 belum lengkap. Atur D1_DATABASE_NAME dan D1_DATABASE_ID pada Cloudflare Workers Builds → Settings → Build → Build variables and secrets.'
  );
  process.exit(1);
}

if (!/^[A-Za-z0-9_-]{1,64}$/.test(databaseName)) {
  console.error('D1_DATABASE_NAME tidak valid. Gunakan hanya huruf, angka, tanda hubung, atau garis bawah.');
  process.exit(1);
}

if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(databaseId)) {
  console.error('D1_DATABASE_ID tidak memiliki format UUID Cloudflare yang valid.');
  process.exit(1);
}

const base = await readFile(new URL('../wrangler.base.toml', import.meta.url), 'utf8');
const d1Binding = [
  '',
  '[[d1_databases]]',
  'binding = "DB"',
  `database_name = "${databaseName}"`,
  `database_id = "${databaseId}"`,
  'migrations_dir = "migrations"',
  ''
].join('\n');

await writeFile(new URL('../wrangler.toml', import.meta.url), `${base.trimEnd()}\n${d1Binding}`, 'utf8');
console.log('Konfigurasi Worker dibuat dari Cloudflare Build secrets. Nilai D1 tidak ditulis ke repository.');
