import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DB_PATH || path.join(dataDir, 'germany_masters.db');
const db = new DatabaseSync(dbPath);

// Tuned for high-concurrency multi-user workloads (10,000+ users)
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA temp_store = MEMORY;
  PRAGMA cache_size = -64000;
  PRAGMA foreign_keys = ON;
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

  CREATE TABLE IF NOT EXISTS password_resets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    code_hash TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_resets_user ON password_resets(user_id);

  CREATE TABLE IF NOT EXISTS user_workspaces (
    user_id TEXT PRIMARY KEY,
    data_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS community_groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    room_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    sender_name TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_chat_room_time ON chat_messages(room_id, created_at);
`);

// Seed default Germany Masters community groups if empty
const groupCount = db.prepare('SELECT COUNT(*) as cnt FROM community_groups').get();
if (groupCount.cnt === 0) {
  const seedGroup = db.prepare(
    'INSERT INTO community_groups (id, name, description, category, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const now = new Date().toISOString();
  seedGroup.run('grp-general', 'General — WiSe 2027 & SoSe 2028', 'Introduce yourself, share your target universities, and ask general admission questions.', 'General', 'system', now);
  seedGroup.run('grp-aps-ua', 'APS & Uni-Assist Helpdesk', 'Discuss APS verification timelines, VPD uploads, and Uni-Assist document rules.', 'Verification', 'system', now);
  seedGroup.run('grp-sop-cv', 'SOP, CV & ECTS Reviews', 'Get peer feedback on your German SOP structure, Europass CV, and Bavarian grade.', 'Applications', 'system', now);
  seedGroup.run('grp-cs-ai', 'CS, AI & Data Science Applicants', 'TUM, RWTH Aachen, TU Berlin, Saarland, KIT, and FAU program discussions.', 'Programs', 'system', now);
  seedGroup.run('grp-visa-housing', 'Blocked Account, Visa & Housing', 'Compare Expatrio/Coracle, VFS visa slots, and WG/Studierendenwerk tips.', 'Finance & Visa', 'system', now);
}

export default db;
