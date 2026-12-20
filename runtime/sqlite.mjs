import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let sqlite;
try {
  sqlite = require('node:sqlite');
} catch (error) {
  if (error.code !== 'ERR_UNKNOWN_BUILTIN_MODULE') throw error;
  const Database = require('better-sqlite3');
  sqlite = { DatabaseSync: Database, backup: (db, path) => db.backup(path) };
}
export const DatabaseSync = sqlite.DatabaseSync;
export const backup = sqlite.backup;
