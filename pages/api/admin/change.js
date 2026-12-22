import crypto from 'crypto';
import { adminRoute } from '../../../src/lib/adminAuth';
import { getGallery } from '../../../src/lib/gallery';
import { applyChange, ChangeError } from '../../../src/lib/galleryChanges';
import { deleteImage, isUploadedImage, writeDoc } from '../../../src/lib/storage';

export default adminRoute(async (req, res) => {
    const change = req.body || {};
    const before = await getGallery();

    // Someone saved from another tab or device since this page was opened.
    if (change.revision !== before.revision) {
        return res.status(409).json({
            error: 'The gallery was changed somewhere else, so this was not saved. It is up to date now, please try again.',
            gallery: before,
        });
    }

    let gallery;
    try {
        gallery = applyChange(before, change, { newKey: crypto.randomUUID(), isAllowedSrc: isUploadedImage });
    } catch (error) {
        if (error instanceof ChangeError) return res.status(400).json({ error: error.message });
        throw error;
    }
    await writeDoc(gallery);

    if (change.action === 'destroy') {
        const gone = before.removed[change.collection].find((item) => item.key === change.key);
        await deleteImage(gone.src).catch((error) => console.error('Could not delete the picture file', error));
    }

    let live = true;
    try {
        // The home page shows the first few of each collection.
        await Promise.all(['/', `/${change.collection}`].map((page) => res.unstable_revalidate(page)));
    } catch (error) {
        console.error(error);
        live = false;
    }
    return res.status(200).json({ gallery, live });
});
