import Database, { type Database as DatabaseType } from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const db: DatabaseType = new Database(path.join(__dirname, 'forge.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS nodes (
    id TEXT PRIMARY KEY,
    owner_id TEXT,
    name TEXT,
    model TEXT,
    vram_gb INTEGER,
    credits_earned INTEGER DEFAULT 0,
    status TEXT DEFAULT 'offline',
    last_seen INTEGER,
    created_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS wallets (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    balance INTEGER DEFAULT 0,
    total_earned INTEGER DEFAULT 0,
    total_spent INTEGER DEFAULT 0,
    updated_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    from_wallet_id TEXT,
    to_wallet_id TEXT,
    amount INTEGER,
    type TEXT,
    description TEXT,
    task_id TEXT,
    created_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY,
    owner_id TEXT,
    name TEXT,
    description TEXT,
    system_prompt TEXT,
    cost_per_minute INTEGER,
    is_listed INTEGER DEFAULT 0,
    total_hired INTEGER DEFAULT 0,
    created_at INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    agent_id TEXT,
    requester_id TEXT,
    node_id TEXT,
    status TEXT DEFAULT 'pending',
    input TEXT,
    output TEXT,
    credits_spent INTEGER DEFAULT 0,
    started_at INTEGER,
    completed_at INTEGER
  );
`);
