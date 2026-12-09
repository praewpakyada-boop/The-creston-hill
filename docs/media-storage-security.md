# Private media storage and public-store remediation

The media CMS uses one **private** Vercel Blob store for its state, drafts,
revisions, audit history, library files, delivery variants, and original archives.
Configure `BLOB_READ_WRITE_TOKEN` for that private store. `BLOB_STORE_ACCESS` may
be omitted (defaults to `private`) or set to `private`; public or invalid values
intentionally disable storage, including direct-upload token issuance. This
applies on Vercel and in standalone deployments. Without a token, standalone
local development still uses `.data/media-cms`; Vercel has no filesystem fallback.

All server Blob reads and writes use private access. Published delivery stays
behind `/api/media/asset`, where published-asset and owner-session checks apply.
Do not connect a public store to this backend. The access option must match the
store itself; changing an environment variable does not make a public store
private. Blob store access is chosen at creation and cannot be changed in place.
See [Blob SDK access modes](https://vercel.com/docs/vercel-blob/using-blob-sdk)
and [store migration guidance](https://vercel.com/kb/guide/migrate-from-netlify-blobs-to-vercel-blob).

## Existing public data requires a separate, approved cleanup

This code fix prevents new CMS writes in public mode. It **does not revoke**
existing public URLs, delete objects, migrate data, or invalidate outstanding
upload tokens. Do not consider an already exposed store remediated just because
the code is deployed or `BLOB_STORE_ACCESS` is changed.

Under an owner-approved retention and incident-response plan:

1. Pause writes and token issuance from every deployment still using the public
   store, including older previews. Inventory the affected objects without
   publishing their URLs or contents. Include both `cms/media-store.json` and
   `cms/preview/media-store.json`, original archives, and unpublished variants.
2. Decide what must be preserved, migrated, or deleted. Create a separate private
   store and securely copy approved retained state and media, preserving pathnames
   referenced by the state. Keep backups private and access-controlled.
3. Connect the private store token to the intended environments and set private
   access. Deploy the fix; verify retained state, owner-only draft/archive access,
   published delivery, and private large-file uploads with synthetic media.
4. After preservation is verified and deletion is authorized, remove exposed
   objects from the old public store and verify their old URLs are no longer
   retrievable. Revoke/rotate affected credentials and address outstanding upload
   tokens according to the incident plan. Previously downloaded copies cannot be
   recalled.

If a future feature needs public derivatives, use a separate public store and
publish only approved delivery files. Never move the shared private CMS store
back to public mode.
