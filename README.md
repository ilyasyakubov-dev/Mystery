# MYSTERY

## Запуск
```bash
npm install
npm run dev
```
Нужен Node.js 22+. Без ключей Supabase работает демо-режим (данные в localStorage браузера):
- `detective@mystery.app` / `demo123`
- `admin@mystery.app` / `admin123`

Демо-режим не защищён: ответы и пароли доступны в браузере. Для публикации используйте Supabase.

## Supabase
1. Создайте проект на supabase.com.
2. SQL Editor: выполните `supabase/schema.sql`, затем `supabase/seed.sql`.
3. Скопируйте `.env.example` в `.env`, впишите Project URL и anon key, перезапустите сервер.
4. Authentication → URL Configuration: укажите адрес сайта и добавьте `<адрес>/reset` в Redirect URLs.
5. Зарегистрируйтесь и назначьте себя админом:
```sql
update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
```

## Структура
```
src/
  components/  layout, ui, cases, investigation, admin
  pages/       страницы, в т.ч. admin/
  context/     состояние приложения
  lib/         api (demo + supabase), подсчёт баллов, уровни, SVG-графика
  data/        10 дел
supabase/      схема (RLS, RPC) и данные
```
После правки дел в `src/data`: `npm run seed`.
# Mystery
