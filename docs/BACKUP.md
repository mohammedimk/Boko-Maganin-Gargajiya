# Backup and export

**Quick backup (products):** Admin → Export / backup → download **JSON** (re-importable with `npm run seed -- file.json`) and **CSV** (opens in Excel/Sheets). Includes drafts and private notes — store privately. Do this regularly, e.g. weekly and before bulk edits.

**Full database backup (recommended):** Supabase → Project → Database → Backups (availability depends on plan). Or with the Supabase CLI / `pg_dump` using the connection string from Project Settings → Database:
```bash
pg_dump "postgresql://postgres:PASSWORD@db.xxxx.supabase.co:5432/postgres" --schema=public --no-owner -f backup.sql
```
**Photos:** they are in Storage bucket `product-images` (not inside the export). Download from Supabase → Storage, or keep your original photo files. Product records refer to them as `products/<file>`.

**Restore:** re-run migrations 001–003 on a fresh project, import `backup.sql` or the JSON via `npm run seed`, re-upload photos to the same paths.
