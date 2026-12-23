// One shared password (ADMIN_PASSWORD) and a signed cookie. The signing key comes
// from the password, so changing the password signs everybody out.
import crypto from 'crypto';

const COOKIE = 'gallery_admin';
const SESSION_SECONDS = 60 * 60 * 24 * 180;
export const MIN_PASSWORD_LENGTH = 10;
const MAX_ATTEMPTS = 10;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

const attempts = new Map();
let cachedKey;

const password = () => process.env.ADMIN_PASSWORD || '';
export const hasPassword = () => Boolean(password());
export const isPasswordReady = () => password().length >= MIN_PASSWORD_LENGTH;

const signingKey = () => {
    if (!cachedKey) cachedKey = crypto.scryptSync(password(), 'alisonray.gallery session', 32);
    return cachedKey;
};
const sign = (value) => crypto.createHmac('sha256', signingKey()).update(value).digest('base64url');
const same = (a, b) => {
    const hash = (value) => crypto.createHash('sha256').update(value).digest();
    return crypto.timingSafeEqual(hash(a), hash(b));
};

export function isSignedIn(req) {
    if (!isPasswordReady()) return false;
    const [expires, signature] = (req.cookies[COOKIE] || '').split('.');
    return Boolean(expires && signature) && same(signature, sign(expires)) && Number(expires) > Date.now();
}

const setCookie = (res, value, maxAge) => {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    res.setHeader('Set-Cookie', `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`);
};

export function signIn(res) {
    const expires = String(Date.now() + SESSION_SECONDS * 1000);
    setCookie(res, `${expires}.${sign(expires)}`, SESSION_SECONDS);
}

export const signOut = (res) => setCookie(res, '', 0);

export async function checkPassword(req, given) {
    // Best effort only: each server instance counts for itself.
    const who = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',')[0];
    const recent = (attempts.get(who) || []).filter((time) => time > Date.now() - ATTEMPT_WINDOW_MS);
    if (recent.length >= MAX_ATTEMPTS) return 'blocked';
    if (isPasswordReady() && typeof given === 'string' && same(given.trim(), password().trim())) {
        attempts.delete(who);
        return 'ok';
    }
    attempts.set(who, [...recent, Date.now()]);
    await new Promise((resolve) => setTimeout(resolve, 700));
    return 'wrong';
}

// Wraps the admin API routes. The custom header cannot be sent by another site's
// form, which keeps other sites from acting through Alison's cookie.
export const adminRoute = (handler, { requireSignIn = true } = {}) => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'POST' || !req.headers['x-gallery-admin']) {
        return res.status(405).json({ error: 'Not allowed.' });
    }
    if (requireSignIn && !isSignedIn(req)) {
        return res.status(401).json({ error: 'You have been signed out. Please sign in again.' });
    }
    try {
        return await handler(req, res);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Something went wrong and nothing was saved. Please try again.' });
    }
};
