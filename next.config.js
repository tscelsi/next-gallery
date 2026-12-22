// Pictures added in the admin are served from this project's Vercel Blob store.
const blobStoreId = (process.env.BLOB_STORE_ID || '').replace(/^store_/, '')
  || (process.env.BLOB_READ_WRITE_TOKEN || '').split('_')[3];

module.exports = {
  reactStrictMode: true,
  images: {
    domains: blobStoreId ? [`${blobStoreId.toLowerCase()}.public.blob.vercel-storage.com`] : [],
  },
};
