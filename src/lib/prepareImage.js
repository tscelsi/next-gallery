// Runs in the browser. Turns whatever the camera or computer gives us into a
// JPEG small enough to upload. Redrawing also drops hidden details such as the
// place where the photo was taken.
const MAX_SIDE = 2400;
const MAX_BYTES = 4 * 1024 * 1024;

const load = (file) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('This file could not be opened as a picture. Please try a JPEG or PNG file.'));
    };
    img.src = url;
});

const draw = (img, maxSide, quality) => new Promise((resolve) => {
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(resolve, 'image/jpeg', quality);
});

export default async function prepareImage(file) {
    const { img, url } = await load(file);
    try {
        for (const [side, quality] of [[MAX_SIDE, 0.92], [MAX_SIDE, 0.82], [1800, 0.8]]) {
            const blob = await draw(img, side, quality);
            if (blob && blob.size <= MAX_BYTES) return blob;
        }
    } finally {
        URL.revokeObjectURL(url);
    }
    throw new Error('This picture could not be prepared. Please try a different one.');
}
