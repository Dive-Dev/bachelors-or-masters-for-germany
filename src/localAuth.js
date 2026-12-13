const LOCAL_USERS_KEY = 'gm_local_users_v1';
const LOCAL_WS_PREFIX = 'gm_local_ws_v1_';

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function localSignup({ name, email, password, initialWorkspace }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = readUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error('An account with this email already exists.');
  }
  const id = `local-${Date.now()}`;
  const passwordHash = await hashPassword(password);
  const user = { id, name: name.trim(), email: cleanEmail, created_at: new Date().toISOString() };
  users.push({ ...user, passwordHash });
  writeUsers(users);
  if (initialWorkspace) {
    localStorage.setItem(LOCAL_WS_PREFIX + id, JSON.stringify(initialWorkspace));
  }
  return { token: `local:${id}`, user };
}

export async function localLogin({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = readUsers();
  const found = users.find((u) => u.email === cleanEmail);
  if (!found) {
    throw new Error('Invalid email or password.');
  }
  const passwordHash = await hashPassword(password);
  if (found.passwordHash !== passwordHash) {
    throw new Error('Invalid email or password.');
  }
  const { passwordHash: _ignored, ...user } = found;
  return { token: `local:${user.id}`, user };
}

export function localForgotPassword({ email }) {
  const cleanEmail = email.trim().toLowerCase();
  const users = readUsers();
  const found = users.find((u) => u.email === cleanEmail);
  const code = String(Math.floor(100000 + Math.random() * 900000));
  if (found) {
    sessionStorage.setItem(`gm_reset_${cleanEmail}`, code);
  }
  return {
    message: 'A 6-digit reset code has been generated (valid for this browser session).',
    devResetCode: found ? code : undefined,
  };
}

export async function localResetPassword({ email, code, newPassword }) {
  const cleanEmail = email.trim().toLowerCase();
  const expected = sessionStorage.getItem(`gm_reset_${cleanEmail}`);
  if (!expected || expected !== code.trim()) {
    throw new Error('Invalid or expired reset code.');
  }
  const users = readUsers();
  const idx = users.findIndex((u) => u.email === cleanEmail);
  if (idx === -1) {
    throw new Error('Account not found.');
  }
  users[idx].passwordHash = await hashPassword(newPassword);
  writeUsers(users);
  sessionStorage.removeItem(`gm_reset_${cleanEmail}`);
  return { message: 'Password updated successfully. You can now log in.' };
}

export function getLocalUserFromToken(token) {
  if (!token || !token.startsWith('local:')) return null;
  const id = token.slice(6);
  const users = readUsers();
  const found = users.find((u) => u.id === id);
  if (!found) return null;
  const { passwordHash: _ignored, ...user } = found;
  return user;
}

export function getLocalWorkspace(userId) {
  try {
    const raw = localStorage.getItem(LOCAL_WS_PREFIX + userId);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveLocalWorkspace(userId, workspace) {
  localStorage.setItem(LOCAL_WS_PREFIX + userId, JSON.stringify(workspace));
}
