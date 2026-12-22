![Alison Ray](./public/alison_ray_logo.png)

---

An artsy website for an artsy Alison. 

## Adding and changing pictures

Alison signs in at `/admin` to add, change, reorder and remove paintings and photographs. Changes show on the site within seconds and need no deploy.

It needs two things in the Vercel project, followed by a redeploy:

1. A **public** Vercel Blob store, connected to the project (this sets `BLOB_STORE_ID`).
2. An `ADMIN_PASSWORD` environment variable of at least 10 characters. Changing it signs everybody out.

Until both exist, `/admin` says it is not switched on and the site shows the pictures in `src/data/initialGallery.json`. The first save copies that list into the store, and from then on the store is what the site shows. Preview deployments keep their changes separate from the live site.

To try it locally, run `ADMIN_PASSWORD=<anything over 10 characters> npm run dev`. Without a store, changes are kept in `.gallery-data` and `public/_uploads`.
