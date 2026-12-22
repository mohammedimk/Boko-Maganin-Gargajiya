-- ONE-TIME ADMIN BOOTSTRAP (do not run until you have created the user).
-- 1. Supabase Dashboard > Authentication > Users > "Add user" > "Create new user"
--    (enter the owner's email + a strong password, tick "Auto Confirm User").
--    Public sign-ups should be switched OFF (Authentication > Sign In / Providers).
-- 2. Replace the email below, then run this in the SQL Editor.
--    Repeat with another email to authorise an additional admin.

insert into public.admins (user_id, email)
select id, email from auth.users where email = 'OWNER-EMAIL@example.com'
on conflict (user_id) do nothing;

-- To remove an admin:
-- delete from public.admins where email = 'someone@example.com';
