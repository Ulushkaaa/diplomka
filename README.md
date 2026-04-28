# РАБОТА KG — MVP карьерного портала

Веб-приложение для поиска вакансий в Кыргызстане. Роли: **кандидат** и **работодатель**.

---

## Стек
- **Frontend**: React 18 + Vite + React Router + Zustand + TailwindCSS + React Leaflet
- **Backend**: Node.js + Express + MongoDB + Mongoose
- **Auth**: JWT (localStorage)

---

## Быстрый старт

### 1. Требования
- Node.js 18+
- MongoDB (локально или Atlas)

### 2. Установка

```bash
# В корне проекта
npm install

# Установить зависимости сервера и клиента
npm run install:all
```

### 3. Настройка окружения

Отредактируйте `server/.env`:
```
MONGO_URI=mongodb://localhost:27017/jobmap
JWT_SECRET=supersecretkey123
PORT=5000
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

И добавьте `client/.env`:
```
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

### 4. Заполнить базу тестовыми данными

```bash
npm run seed
```

Это создаст:
- 6 пользователей (3 кандидата, 3 работодателя)
- 32 вакансии (включая Бишкек, Ош, Каракол и другие города)
- 8 откликов
- 4 чата
- 12 сообщений

### 5. Запуск

```bash
npm run dev
```

Откроет:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

---

## Тестовые аккаунты (после seed)

| Роль | Email | Пароль |
|------|-------|--------|
| Кандидат | aidan@mail.com | pass1234 |
| Кандидат | temir@mail.com | pass1234 |
| Кандидат | nurzat@mail.com | pass1234 |
| Работодатель | kairat@mail.com | pass1234 |
| Работодатель | gulnara@mail.com | pass1234 |
| Работодатель | almaz@mail.com | pass1234 |

---

## Функционал

| Роут | Описание |
|------|----------|
| `/teaser` | Тизер с замазанными вакансиями |
| `/login`, `/register` | Авторизация |
| `/app/feed` | Лента вакансий + фильтры |
| `/app/vacancies/:id` | Страница вакансии + отклик |
| `/app/map` | Карта вакансий (OpenStreetMap) |
| `/app/chat` | Список чатов |
| `/app/chat/:id` | Переписка |
| `/app/profile` | Профиль |
| `/app/profile/edit` | Редактирование профиля |
| `/app/applications` | Отклики кандидата |
| `/app/employer/applications` | Отклики на вакансии работодателя |
| `/app/employer/vacancy/new` | Создать вакансию |

---

## Структура проекта

```
jobmap/
├── server/
│   ├── models/          # User, Vacancy, Application, ChatThread, Message
│   ├── routes/          # auth, vacancies, applications, chats, profile
│   ├── middleware/      # auth.js (JWT)
│   ├── fixtures/        # users.json, vacancies.json
│   ├── seed.js
│   └── index.js
└── client/
    └── src/
        ├── pages/       # Все страницы
        ├── components/  # AppLayout, VacancyCard
        ├── store/       # authStore (Zustand)
        └── api/         # axios instance
```
