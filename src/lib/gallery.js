import initialGallery from '../data/initialGallery.json';
import { isStorageReady, readLatestDoc } from './storage';

export const COLLECTIONS = ['paintings', 'photographs'];

// How often a page checks for changes by itself. Saving in the admin refreshes
// the pages straight away, so in production this is only a safety net, and a slow
// one because each check counts towards the free storage allowance.
export const REVALIDATE_SECONDS = process.env.VERCEL_ENV === 'preview' ? 10 : 60 * 60 * 24;

// The gallery as it was before the admin existed, until the first change is saved.
export async function getGallery() {
    const saved = isStorageReady() ? await readLatestDoc() : null;
    return saved || { revision: 0, ...initialGallery, removed: { paintings: [], photographs: [] } };
}
