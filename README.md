# РАБОТА KG — MVP карьерного портала

Веб-приложение для поиска вакансий в Кыргызстане.

**Роли платформы:** кандидат, работодатель, администратор (с RBAC внутри админки).

---

## Стек

- **Frontend**: React 18 + Vite + React Router + Zustand + TailwindCSS + React Leaflet
- **Backend**: Node.js + Express + MongoDB + Mongoose
- **Auth**: JWT (localStorage) + Google Sign-In (опционально)

---

## Быстрый старт

### 1. Требования

- Node.js 18+
- MongoDB (локально или Atlas)

### 2. Установка

```bash
npm install
npm run install:all
```

### 3. Настройка окружения

`server/.env`:

```
MONGO_URI=mongodb://localhost:27017/jobmap
JWT_SECRET=supersecretkey123
PORT=5001
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

`client/.env`:

```
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

### 4. Заполнить базу тестовыми данными

```bash
npm run seed
```

Создаётся:

- 11 пользователей (3 кандидата, 3 работодателя, 5 админов с разными ролями)
- **42 вакансии** с разнообразными полями для фильтров (опыт, формат, график, уровень и т.д.)
- Справочники, резюме, жалобы, уведомления, отклики, чаты

### 5. Запуск

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5001
- Admin panel: http://localhost:5173/admin (вход под админ-аккаунтом)

---

## Тестовые аккаунты (после `npm run seed`)

Пароль для всех тестовых пользователей: **`pass1234`**

### Кандидаты и работодатели

| Роль | Email | Зачем |
|------|-------|--------|
| Кандидат | aidan@mail.com | Отклики, лента, чаты |
| Кандидат | temir@mail.com | Второй кандидат |
| Кандидат | nurzat@mail.com | Третий кандидат |
| Работодатель | kairat@mail.com | Публикация вакансий |
| Работодатель | gulnara@mail.com | Вакансии в Оше |
| Работодатель | almaz@mail.com | Вакансии в Бишкеке |

### Админ-панель (RBAC)

Все админы: `role = admin` + свой `adminRole`. Вход на `/login`, затем `/admin`.



Меню в админке **автоматически скрывает** разделы, к которым у роли нет прав.

---

## Фильтры вакансий (лента `/app/feed`)

Сохранены базовые: город, навык, зарплата от/до.

Добавлены HH-style фильтры (server-side + URL):

- Опыт, тип занятости, формат работы, график
- Уровень (junior/middle/senior/lead), размер компании
- Договорная / не указана зарплата
- Срочный найм, релокация, виза
- Дата публикации (24ч / 3д / неделя / месяц)
- Сортировка: новые, зарплата ↑↓, релевантность

После `npm run seed` по каждому фильтру в сайдбаре должны находиться вакансии.

---

## Роуты приложения

| Роут | Описание |
|------|----------|
| `/teaser` | Тизер |
| `/login`, `/register` | Авторизация |
| `/app/feed` | Лента + расширенные фильтры |
| `/app/vacancies/:id` | Вакансия |
| `/app/map` | Карта |
| `/app/chat` | Чаты |
| `/app/profile` | Профиль |
| `/app/applications` | Отклики кандидата |
| `/app/employer/*` | Работодатель |
| `/admin/*` | Admin panel (только `role=admin`) |

### Admin API (примеры)

- `GET /api/admin/me` — права и меню текущего админа
- `GET /api/admin/dashboard`
- `GET /api/admin/users`, `GET /api/admin/users/:id/activity`
- `GET /api/admin/vacancies`, `PATCH .../approve|reject|hide`
- `GET /api/admin/resumes`, `GET /api/admin/reports`
- `GET/POST/PATCH/DELETE /api/admin/references`
- `GET/POST/PATCH /api/admin/notifications`
- `GET /api/admin/audit`

---

## Структура проекта

```
jobmap2/
├── server/
│   ├── models/       # User, Vacancy, Application, Resume, Report, AuditLog, ReferenceItem, Notification
│   ├── routes/       # auth, vacancies, applications, chats, profile, admin
│   ├── middleware/   # auth, adminAuth
│   ├── utils/        # permissions, vacancyQuery, audit, adminNav
│   ├── fixtures/
│   └── seed.js
└── client/
    └── src/
        ├── pages/admin/
        ├── context/AdminContext.jsx
        └── components/AdminLayout.jsx
```
