# Admin users (no public registration)

An admin is **a Supabase Auth user whose id is listed in `public.admins`**. Being able to sign in is not enough.

**Add the first/another admin**
1. Supabase → Authentication → Users → **Add user → Create new user** (email, strong password, *Auto Confirm User*). Or **Invite user** by email.
2. SQL Editor:
   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'new-admin@example.com'
   on conflict (user_id) do nothing;
   ```
**Remove an admin:** `delete from public.admins where email = 'x@example.com';` (and delete the user in Authentication if wanted).

Keep "Allow new users to sign up" **off**. Consider enabling MFA/CAPTCHA in Supabase Auth. Use unique strong passwords. The admin list can only be changed through the SQL Editor/service role, never through the website.
