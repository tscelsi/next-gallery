export default async function api(path, body) {
    const isFile = body instanceof Blob;
    let res;
    try {
        res = await fetch(`/api/admin/${path}`, {
            method: 'POST',
            headers: { 'x-gallery-admin': '1', 'Content-Type': isFile ? body.type : 'application/json' },
            body: isFile ? body : JSON.stringify(body || {}),
        });
    } catch {
        throw new Error('Could not reach the website. Please check your internet connection and try again.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const error = new Error(data.error || 'Something went wrong. Please try again.');
        error.gallery = data.gallery;
        throw error;
    }
    return data;
}
