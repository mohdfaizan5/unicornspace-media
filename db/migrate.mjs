// Applies db/migrations/*.sql in order to a Neon branch, once each.
// Usage: node db/migrate.mjs <branch>      (requires `neon login` and a linked project)
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const branch = process.argv[2];
// The branch is required on purpose, so nothing is ever applied to production by default.
if (!branch || !/^[\w./-]+$/.test(branch)) {
  console.error("Usage: node db/migrate.mjs <branch>");
  process.exit(1);
}

const dir = fileURLToPath(new URL("./migrations/", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "migrate-"));

function psql(sql, extra = "") {
  const file = join(work, "step.sql");
  writeFileSync(file, sql);
  // `shell` is needed to launch the neon.cmd shim on Windows.
  const result = spawnSync(`neon psql ${branch} -- -v ON_ERROR_STOP=1 -X -q ${extra} -f "${file}"`, {
    shell: true,
    encoding: "utf8",
  });
  if (result.status !== 0) {
    rmSync(work, { recursive: true, force: true });
    console.error(result.stderr || result.stdout);
    process.exit(1);
  }
  return result.stdout;
}

psql(`create table if not exists public.schema_migrations (
  version text primary key,
  applied_at timestamptz not null default now()
);`);

const applied = new Set(psql("select version from public.schema_migrations;", "-t -A").split(/\r?\n/).filter(Boolean));

for (const name of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
  if (applied.has(name)) continue;
  console.log(`applying ${name}`);
  psql(`begin;\n${readFileSync(join(dir, name), "utf8")}\ninsert into public.schema_migrations (version) values ('${name}');\ncommit;\n`);
}

rmSync(work, { recursive: true, force: true });
console.log("migrations up to date");
