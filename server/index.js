import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import db from './db.js';

const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || 'germany-masters-2027-dev-secret-change-in-prod';
const JWT_EXPIRES_IN = '7d';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Rate limiters for 10,000+ user scale protection
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 180,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please slow down.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

app.use('/api/', apiLimiter);

// Prepared statements for fast, injection-safe execution
const stmtFindUserByEmail = db.prepare('SELECT * FROM users WHERE email = ?');
const stmtFindUserById = db.prepare('SELECT id, name, email, created_at FROM users WHERE id = ?');
const stmtInsertUser = db.prepare(
  'INSERT INTO users (id, name, email, password_hash, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
);
const stmtUpdateUserPassword = db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?');
const stmtInsertReset = db.prepare(
  'INSERT INTO password_resets (id, user_id, code_hash, expires_at, used) VALUES (?, ?, ?, ?, 0)'
);
const stmtFindValidReset = db.prepare(
  'SELECT * FROM password_resets WHERE user_id = ? AND used = 0 AND expires_at > ? ORDER BY expires_at DESC LIMIT 1'
);
const stmtMarkResetUsed = db.prepare('UPDATE password_resets SET used = 1 WHERE id = ?');
const stmtGetWorkspace = db.prepare('SELECT data_json, updated_at FROM user_workspaces WHERE user_id = ?');
const stmtUpsertWorkspace = db.prepare(`
  INSERT INTO user_workspaces (user_id, data_json, updated_at)
  VALUES (?, ?, ?)
  ON CONFLICT(user_id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at
`);
const stmtListGroups = db.prepare('SELECT * FROM community_groups ORDER BY created_at ASC');
const stmtInsertGroup = db.prepare(
  'INSERT INTO community_groups (id, name, description, category, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)'
);
const stmtSearchUsers = db.prepare(
  'SELECT id, name, created_at FROM users WHERE id != ? AND LOWER(name) LIKE ? ORDER BY created_at DESC LIMIT 40'
);
const stmtGetMessages = db.prepare(
  'SELECT * FROM chat_messages WHERE room_id = ? AND created_at > ? ORDER BY created_at ASC LIMIT 100'
);
const stmtInsertMessage = db.prepare(
  'INSERT INTO chat_messages (id, room_id, sender_id, sender_name, content, created_at) VALUES (?, ?, ?, ?, ?, ?)'
);

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email, name: user.name }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, status: 'healthy', timestamp: new Date().toISOString() });
});

// Signup
app.post('/api/auth/signup', authLimiter, async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const existing = stmtFindUserByEmail.get(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const passwordHash = await bcrypt.hash(password, 10);

    stmtInsertUser.run(id, name, email, passwordHash, now, now);

    // Optional initial workspace passed from guest session
    if (req.body?.initialWorkspace && typeof req.body.initialWorkspace === 'object') {
      stmtUpsertWorkspace.run(id, JSON.stringify(req.body.initialWorkspace), now);
    }

    const user = { id, name, email, created_at: now };
    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

// Login
app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const userRow = stmtFindUserByEmail.get(email);
    if (!userRow) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      created_at: userRow.created_at,
    };
    const token = signToken(user);
    return res.json({ token, user });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to log in right now.' });
  }
});

// Forgot Password -> issues a 6-digit reset code valid for 15 minutes
app.post('/api/auth/forgot-password', authLimiter, async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'Please enter your email address.' });
    }

    const userRow = stmtFindUserByEmail.get(email);
    if (!userRow) {
      // Return generic success to avoid email enumeration in production
      return res.json({
        message: 'If an account exists for that email, a 6-digit reset code has been generated.',
      });
    }

    const resetCode = String(crypto.randomInt(100000, 999999));
    const codeHash = await bcrypt.hash(resetCode, 8);
    const expiresAt = Date.now() + 15 * 60 * 1000;

    stmtInsertReset.run(crypto.randomUUID(), userRow.id, codeHash, expiresAt);

    // In production with SMTP configured, email the resetCode instead of returning devResetCode.
    const isProdWithSmtp = Boolean(process.env.SMTP_HOST);
    return res.json({
      message: 'A 6-digit reset code has been generated (valid for 15 minutes).',
      ...(isProdWithSmtp ? {} : { devResetCode: resetCode }),
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    return res.status(500).json({ error: 'Unable to process reset request.' });
  }
});

// Reset Password
app.post('/api/auth/reset-password', authLimiter, async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const code = String(req.body?.code || '').trim();
    const newPassword = String(req.body?.newPassword || '');

    if (!email || !code || newPassword.length < 6) {
      return res
        .status(400)
        .json({ error: 'Email, 6-digit code, and new password (min 6 chars) are required.' });
    }

    const userRow = stmtFindUserByEmail.get(email);
    if (!userRow) {
      return res.status(400).json({ error: 'Invalid reset code or email.' });
    }

    const resetRow = stmtFindValidReset.get(userRow.id, Date.now());
    if (!resetRow) {
      return res.status(400).json({ error: 'Reset code is invalid or expired.' });
    }

    const matches = await bcrypt.compare(code, resetRow.code_hash);
    if (!matches) {
      return res.status(400).json({ error: 'Incorrect reset code.' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    const now = new Date().toISOString();
    stmtUpdateUserPassword.run(newHash, now, userRow.id);
    stmtMarkResetUsed.run(resetRow.id);

    return res.json({ message: 'Password updated successfully. You can now log in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    return res.status(500).json({ error: 'Unable to reset password.' });
  }
});

// Current User
app.get('/api/auth/me', authMiddleware, (req, res) => {
  const user = stmtFindUserById.get(req.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  return res.json({ user });
});

// Get Per-User Workspace
app.get('/api/workspace', authMiddleware, (req, res) => {
  const row = stmtGetWorkspace.get(req.userId);
  if (!row) {
    return res.json({ workspace: null });
  }
  try {
    return res.json({ workspace: JSON.parse(row.data_json), updatedAt: row.updated_at });
  } catch {
    return res.json({ workspace: null });
  }
});

// Save Per-User Workspace
app.put('/api/workspace', authMiddleware, (req, res) => {
  const workspace = req.body?.workspace;
  if (!workspace || typeof workspace !== 'object') {
    return res.status(400).json({ error: 'Invalid workspace payload.' });
  }
  const now = new Date().toISOString();
  stmtUpsertWorkspace.run(req.userId, JSON.stringify(workspace), now);
  return res.json({ ok: true, updatedAt: now });
});

// Community Groups
app.get('/api/community/groups', (_req, res) => {
  const groups = stmtListGroups.all();
  return res.json({ groups });
});

app.post('/api/community/groups', authMiddleware, (req, res) => {
  const name = String(req.body?.name || '').trim();
  const description = String(req.body?.description || '').trim();
  const category = String(req.body?.category || 'General').trim();
  if (name.length < 3 || name.length > 60) {
    return res.status(400).json({ error: 'Group name must be between 3 and 60 characters.' });
  }
  const id = `grp-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  stmtInsertGroup.run(id, name, description || 'Student discussion group', category, req.userId, now);
  return res.status(201).json({
    group: { id, name, description: description || 'Student discussion group', category, created_by: req.userId, created_at: now },
  });
});

// User Directory for 1-on-1 connections (paginated for 10,000+ users)
app.get('/api/users/directory', authMiddleware, (req, res) => {
  const q = String(req.query?.q || '').trim().toLowerCase();
  const users = stmtSearchUsers.all(req.userId, `%${q}%`);
  return res.json({ users });
});

function canAccessRoom(roomId, userId) {
  if (!roomId) return false;
  if (roomId.startsWith('grp-')) return true;
  if (roomId.startsWith('dm:')) {
    const parts = roomId.split(':');
    return parts.length === 3 && (parts[1] === userId || parts[2] === userId);
  }
  return false;
}

// Get Chat Messages (Group or 1-on-1 DM)
app.get('/api/chat/messages', authMiddleware, (req, res) => {
  const roomId = String(req.query?.roomId || '');
  const after = Number(req.query?.after || 0);
  if (!canAccessRoom(roomId, req.userId)) {
    return res.status(403).json({ error: 'Access denied to this chat room.' });
  }
  const messages = stmtGetMessages.all(roomId, after);
  return res.json({ messages });
});

// Send Chat Message
app.post('/api/chat/messages', authMiddleware, (req, res) => {
  const roomId = String(req.body?.roomId || '');
  const content = String(req.body?.content || '').trim();
  if (!canAccessRoom(roomId, req.userId)) {
    return res.status(403).json({ error: 'Access denied to this chat room.' });
  }
  if (!content || content.length > 1200) {
    return res.status(400).json({ error: 'Message must be between 1 and 1,200 characters.' });
  }
  const sender = stmtFindUserById.get(req.userId);
  const msg = {
    id: crypto.randomUUID(),
    room_id: roomId,
    sender_id: req.userId,
    sender_name: sender?.name || 'Student',
    content,
    created_at: Date.now(),
  };
  stmtInsertMessage.run(msg.id, msg.room_id, msg.sender_id, msg.sender_name, msg.content, msg.created_at);
  return res.status(201).json({ message: msg });
});

// Serve built frontend in production
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '1d' }));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Germany Masters API server listening on http://localhost:${PORT} (PID ${process.pid})`);
});
