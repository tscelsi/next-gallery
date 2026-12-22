import sharp from 'sharp';
import { adminRoute } from '../../../src/lib/adminAuth';
import { writeImage } from '../../../src/lib/storage';

// The browser shrinks pictures first (src/lib/prepareImage.js), and Vercel
// refuses requests over 4.5 MB anyway.
const MAX_BYTES = 4.4 * 1024 * 1024;

export const config = { api: { bodyParser: false } };

export default adminRoute(async (req, res) => {
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
        size += chunk.length;
        if (size > MAX_BYTES) return res.status(413).json({ error: 'That picture is too big.' });
        chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    // Only JPEG is accepted, which is what the admin page always sends.
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const metadata = isJpeg && await sharp(buffer).metadata().catch(() => null);
    if (!metadata || !metadata.width) return res.status(400).json({ error: 'That file is not a picture we can use.' });

    // The tiny blurred version shown while the real picture loads.
    const blur = await sharp(buffer).resize(10, 10, { fit: 'inside' }).jpeg().toBuffer();
    const src = await writeImage(buffer);
    return res.status(200).json({
        image: { src, width: metadata.width, height: metadata.height, blurDataURL: `data:image/jpeg;base64,${blur.toString('base64')}` },
    });
});
