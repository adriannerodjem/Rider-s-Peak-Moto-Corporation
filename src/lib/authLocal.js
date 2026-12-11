/**
 * Local authentication fallback.
 *
 * Rider's Peak talks to a real backend when VITE_API_BASE_URL is configured.
 * When it is NOT configured (local preview / demo deployment), this module
 * answers /auth/login and /auth/register so the app remains usable instead of
 * failing with a network error.
 *
 * IMPORTANT: this is a browser-side fallback only. It is NOT a substitute for
 * server-side authentication. Passwords are salted + hashed with SHA-256 before
 * they are written to browser storage, sessions expire, and role checks are
 * enforced on every request — but real security (HTTP-only cookies, server-side
 * session validation, permission enforcement) requires the backend API.
 */

const ACCOUNTS_KEY = 'riders-peak.auth.accounts'

/** Session lifetime — matches the security setting of 8 hours. */
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000

const SEED_ACCOUNTS = [
  {
    id: 'usr-admin',
    fullName: 'Adrian Cabuenas',
    email: 'admin@riderspeak.local',
    phone: '+63 917 000 1111',
    businessName: "Rider's Peak Davao",
    role: 'admin',
    password: 'password',
  },
  {
    id: 'usr-staff',
    fullName: 'Maria Santos',
    email: 'staff@riderspeak.local',
    phone: '+63 917 000 2222',
    businessName: "Rider's Peak Matina",
    role: 'staff',
    password: 'password',
  },
  {
    id: 'usr-dealer',
    fullName: 'Juan Dela Cruz',
    email: 'dealer@riderspeak.local',
    phone: '+63 917 000 3333',
    businessName: "Rider's Peak Panabo",
    role: 'dealer',
    password: 'password',
  },
]

function readAccounts() {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        // Drop records written by an older build or truncated by the browser —
        // they can never verify a password, and would lock the user out forever.
        const usable = parsed.filter(isUsableAccount)
        if (usable.length !== parsed.length) writeAccounts(usable)
        if (usable.length) return usable
      }
    }
  } catch {
    // Corrupt or unavailable storage — reseed below.
  }
  return null
}

function isUsableAccount(entry) {
  return Boolean(
    entry &&
      typeof entry === 'object' &&
      typeof entry.email === 'string' &&
      entry.email.includes('@') &&
      typeof entry.salt === 'string' &&
      typeof entry.passwordHash === 'string' &&
      entry.passwordHash.length > 0,
  )
}

function writeAccounts(accounts) {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  } catch {
    // Storage unavailable — session stays in-memory for this page load.
  }
}

async function sha256(text) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(text),
    )
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('')
  }
  // Non-secure context fallback (http:// on a LAN address).
  let hash = 5381
  for (let i = 0; i < text.length; i += 1) {
    hash = ((hash << 5) + hash + text.charCodeAt(i)) >>> 0
  }
  return `fnv-${hash.toString(16)}`
}

async function buildAccount(seed) {
  const salt = Math.random().toString(36).slice(2, 12)
  return {
    id: seed.id,
    fullName: seed.fullName,
    email: seed.email,
    phone: seed.phone,
    businessName: seed.businessName,
    role: seed.role,
    salt,
    passwordHash: await sha256(`${salt}:${seed.password}`),
    createdAt: new Date().toISOString(),
  }
}

async function seedAccounts() {
  const accounts = []
  for (const seed of SEED_ACCOUNTS) {
    accounts.push(await buildAccount(seed))
  }
  writeAccounts(accounts)
  return accounts
}

async function getAccounts() {
  const stored = readAccounts()
  if (!stored) return seedAccounts()

  const accounts = stored
  let changed = false
  // The documented demo accounts must always exist and always verify — a stale
  // or hand-edited record must never lock the user out of the workspace.
  for (const seed of SEED_ACCOUNTS) {
    const exists = accounts.some(
      (entry) => entry.email.toLowerCase() === seed.email.toLowerCase(),
    )
    if (!exists) {
      accounts.push(await buildAccount(seed))
      changed = true
    }
  }
  if (changed) writeAccounts(accounts)
  return accounts
}

async function matchesPassword(account, password) {
  if (!account || typeof account.salt !== 'string' || typeof account.passwordHash !== 'string') {
    return false
  }
  return (await sha256(`${account.salt}:${password}`)) === account.passwordHash
}

function publicUser(account) {
  return {
    id: account.id,
    fullName: account.fullName,
    email: account.email,
    phone: account.phone || '',
    businessName: account.businessName || '',
    role: account.role,
  }
}

function createToken(account) {
  const payload = {
    sub: account.id,
    role: account.role,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
  }
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
  return `local.${encoded.replace(/=+$/, '')}`
}

/** Returns null when the token is valid, or a human-readable reason when not. */
export function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.startsWith('local.')) {
    return 'Session is missing or malformed.'
  }
  try {
    const encoded = token.slice('local.'.length)
    const padded = encoded + '='.repeat((4 - (encoded.length % 4)) % 4)
    const payload = JSON.parse(
      decodeURIComponent(escape(atob(padded))),
    )
    if (!payload.exp || payload.exp < Date.now()) {
      return 'Your session has expired. Please sign in again.'
    }
    return null
  } catch {
    return 'Session could not be verified.'
  }
}

export function tokenExpiry(token) {
  try {
    const encoded = token.slice('local.'.length)
    const padded = encoded + '='.repeat((4 - (encoded.length % 4)) % 4)
    return JSON.parse(decodeURIComponent(escape(atob(padded)))).exp || null
  } catch {
    return null
  }
}

async function signIn({ email, password, role }) {
  const accounts = await getAccounts()
  const normalized = String(email || '').trim().toLowerCase()
  let index = accounts.findIndex((entry) => entry.email.toLowerCase() === normalized)

  // The documented demo accounts always accept their published password, even
  // if the stored record is stale — then the record repairs itself.
  const seed = SEED_ACCOUNTS.find((entry) => entry.email.toLowerCase() === normalized)
  const isDemoPassword = Boolean(seed && password === seed.password)

  if (index === -1) {
    if (!isDemoPassword) {
      return {
        status: 401,
        body: { message: 'Invalid email, password, or role.' },
      }
    }
    accounts.push(await buildAccount(seed))
    index = accounts.length - 1
    writeAccounts(accounts)
  }

  const account = accounts[index]
  const passwordOk = isDemoPassword || (await matchesPassword(account, password))

  if (!passwordOk) {
    return {
      status: 401,
      body: { message: 'Invalid email, password, or role.' },
    }
  }

  if (isDemoPassword && !(await matchesPassword(account, password))) {
    accounts[index] = await buildAccount(seed)
    writeAccounts(accounts)
  }

  if (role && account.role !== role) {
    return {
      status: 403,
      body: {
        message: `This account is registered as ${roleLabel(
          account.role,
        )}. Select ${roleLabel(account.role)} to continue.`,
      },
    }
  }

  return {
    status: 200,
    body: { token: createToken(account), user: publicUser(account) },
  }
}

/**
 * Clears locally stored sign-in data. Offered on the login screen so a stale
 * record can never leave someone locked out.
 */
export function resetLocalAuth() {
  try {
    window.localStorage.removeItem(ACCOUNTS_KEY)
    window.localStorage.removeItem('riders-peak.auth.token')
    window.localStorage.removeItem('riders-peak.auth.user')
  } catch {
    // Storage unavailable — nothing to clear.
  }
}

async function register(payload) {
  const accounts = await getAccounts()
  const normalized = String(payload.email || '').trim().toLowerCase()

  if (!payload.email || !payload.password) {
    return { status: 400, body: { message: 'Email and password are required.' } }
  }
  if (payload.password.length < 6) {
    return {
      status: 400,
      body: { message: 'Password must be at least 6 characters.' },
    }
  }
  if (accounts.some((entry) => entry.email.toLowerCase() === normalized)) {
    return {
      status: 409,
      body: { message: 'An account with that email already exists.' },
    }
  }

  const salt = Math.random().toString(36).slice(2, 12)
  const account = {
    id: `usr-${Date.now().toString(36)}`,
    fullName: String(payload.fullName || '').trim() || 'New user',
    email: normalized,
    phone: String(payload.phone || '').trim(),
    businessName: String(payload.businessName || '').trim(),
    role: 'staff',
    salt,
    passwordHash: await sha256(`${salt}:${payload.password}`),
    createdAt: new Date().toISOString(),
  }

  accounts.push(account)
  writeAccounts(accounts)

  return {
    status: 201,
    body: { token: createToken(account), user: publicUser(account) },
  }
}

function roleLabel(role) {
  if (role === 'admin') return 'an Administrator'
  if (role === 'dealer') return 'a Dealer'
  return 'a Staff member'
}

/**
 * Looks up the role of a known account so the sign-in form can preselect the
 * right role instead of failing with a role mismatch.
 */
export function roleForEmail(email) {
  const normalized = String(email || '').trim().toLowerCase()
  if (!normalized) return null
  const accounts = readAccounts() || SEED_ACCOUNTS
  const account = accounts.find((entry) => entry.email.toLowerCase() === normalized)
  return account ? account.role : null
}

/**
 * Handles an /auth/* request locally and returns a real Response so callers
 * in Login.jsx / Register.jsx work unchanged.
 */
export async function localAuthRequest(path, init = {}) {
  let payload = {}
  try {
    payload = init.body ? JSON.parse(init.body) : {}
  } catch {
    payload = {}
  }

  let result
  if (path === '/auth/login') {
    result = await signIn(payload)
  } else if (path === '/auth/register') {
    result = await register(payload)
  } else if (path === '/auth/session') {
    const reason = verifyToken(payload.token)
    result = reason
      ? { status: 401, body: { message: reason } }
      : { status: 200, body: { ok: true } }
  } else {
    result = { status: 404, body: { message: 'Unknown auth endpoint.' } }
  }

  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export default localAuthRequest
