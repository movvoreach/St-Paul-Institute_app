# SPI LMS — Student web portal (Vue 3 + Vite)

The student website for St. Paul Institute LMS. It uses the same Laravel API as the
mobile app (`../backend`).

## Run it

```bash
# 1. backend (in ../backend)
php artisan serve            # http://localhost:8000

# 2. this portal
npm install
npm run dev                  # http://localhost:5173
```

The API address is set in `.env`: `VITE_API_URL=http://localhost:8000/api`.

Demo login: `student@example.com` / `password` (40 more students such as
`sophea.heng@student.edu.kh`, same password).

## What talks to which API

| Page | API |
| --- | --- |
| Home, Courses, Course detail | `GET /courses`, `GET /courses/{id}`, `GET /courses/{id}/lessons` |
| Login / Register / Logout | `POST /login`, `POST /register` (needs `password_confirmation`, min 8), `POST /logout` |
| Forgot / reset password | `POST /forgot-password`, `POST /reset-password` (link in the email opens `/reset-password?token=…&email=…`) |
| Dashboard, My courses, Progress | `GET /enrollments` (progress, `completed_count`, `total_lessons`, `next_lesson_id`) |
| Enrol + lesson player | `POST /courses/{id}/enroll`, `GET /lessons/{id}`, `GET /courses/{id}/progress`, `POST /lessons/{id}/start`, `POST /lessons/{id}/complete` |
| Quizzes | `GET /quizzes`, `GET /quizzes/{id}`, `POST /quizzes/{id}/attempts` |
| Assignments (homework) | `GET /homework`, `GET /homework/{id}`, `POST /homework/{id}/submit` (text and/or file) |
| Completion records | `GET /certificates`, `GET /certificates/{courseId}` |
| Account settings | `GET/PUT /me`, `PUT /me/password`, `POST/DELETE /me/avatar` |

Locally, mail is written to `../backend/storage/logs/laravel.log` (`MAIL_MAILER=log`),
so that is where the password-reset link appears.

## Notes

- Lesson text may be HTML or Markdown; it is rendered through `src/utils/richText.js`,
  which keeps only safe tags.
- Lesson notes are saved in the browser (per user and lesson).
- Images in `public/images/` are used as fallbacks when a course has no picture.
- Check the build with `npm run build`.
