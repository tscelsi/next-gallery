// Where Alison's changes are kept.
//
// On Vercel everything lives in a public Vercel Blob store. In `next dev`
// without a store, files are written to disk so the admin can be tried locally.
import fs from 'fs';
import path from 'path';
import { del, list, put } from '@vercel/blob';

const LOCAL_DOCS = path.join(process.cwd(), '.gallery-data');
const LOCAL_UPLOADS = path.join(process.cwd(), 'public', '_uploads');

// Preview deployments share the store with the live site, so they get their own
// folder. That makes it safe to try things out on a preview.
const FOLDER = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production' ? 'live' : 'preview';
const DOC_PREFIX = `${FOLDER}/data/gallery-`;

const hasBlob = () => Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
const onDisk = () => !hasBlob() && process.env.NODE_ENV === 'development';

export const isStorageReady = () => hasBlob() || onDisk();

// Every save is a new file, because overwritten public blobs can be served stale
// for a minute. Names count down, so the newest file always sorts first.
const nextDocName = () => String(9999999999999 - Date.now()).padStart(13, '0') + '.json';

export async function readLatestDoc() {
    if (hasBlob()) {
        const { blobs } = await list({ prefix: DOC_PREFIX, limit: 1 });
        if (blobs.length === 0) return null;
        const res = await fetch(blobs[0].url);
        if (!res.ok) throw new Error(`Could not read the gallery data: ${res.status}`);
        return res.json();
    }
    if (onDisk() && fs.existsSync(LOCAL_DOCS)) {
        const [newest] = fs.readdirSync(LOCAL_DOCS).sort();
        if (newest) return JSON.parse(fs.readFileSync(path.join(LOCAL_DOCS, newest), 'utf8'));
    }
    return null;
}

export async function writeDoc(doc) {
    const body = JSON.stringify(doc);
    if (hasBlob()) {
        await put(DOC_PREFIX + nextDocName(), body, { access: 'public', contentType: 'application/json' });
        return;
    }
    fs.mkdirSync(LOCAL_DOCS, { recursive: true });
    fs.writeFileSync(path.join(LOCAL_DOCS, nextDocName()), body);
}

export async function writeImage(buffer) {
    const name = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.jpg`;
    if (hasBlob()) {
        const blob = await put(`${FOLDER}/images/${name}`, buffer, {
            access: 'public',
            addRandomSuffix: true,
            contentType: 'image/jpeg',
        });
        return blob.url;
    }
    fs.mkdirSync(LOCAL_UPLOADS, { recursive: true });
    fs.writeFileSync(path.join(LOCAL_UPLOADS, name), buffer);
    return `/_uploads/${name}`;
}

export function isUploadedImage(src) {
    if (typeof src !== 'string') return false;
    if (onDisk()) return /^\/_uploads\/[\w-]+\.jpg$/.test(src);
    try {
        const url = new URL(src);
        return url.protocol === 'https:'
            && url.hostname.endsWith('.public.blob.vercel-storage.com')
            && url.pathname.startsWith(`/${FOLDER}/images/`);
    } catch {
        return false;
    }
}

export async function deleteImage(src) {
    if (!isUploadedImage(src)) return;
    if (hasBlob()) await del(src);
    else fs.rmSync(path.join(process.cwd(), 'public', src), { force: true });
}
