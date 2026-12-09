-- 1) First create the owner account in Supabase Dashboard > Authentication > Users.
-- 2) Replace the email below with that exact email address.
-- 3) Run this in Supabase SQL Editor to grant the owner role.

insert into public.profiles (id, role)
select id, 'admin'
from auth.users
where lower(email) = lower('itsvasu558@gmail.com')
on conflict (id) do update set role = 'admin';

-- Verify exactly one owner profile was created:
select u.email, p.role
from auth.users u
join public.profiles p on p.id = u.id
where lower(u.email) = lower('itsvasu558@gmail.com');
