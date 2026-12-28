# Ветеринарная клиника

Двухстраничное веб-приложение на Node.js (Express), HTML, Tailwind CSS и Firebase.
Сущность «Питомец»: Кличка, Вид, Порода, Возраст.

Вход и регистрация по email/паролю (Firebase Authentication, роль admin в коллекции Firestore), страница администратора: добавление, поиск, изменение, удаление записей, «Выйти».

## Запуск

npm install
npm start

http://localhost:3000

## Docker

docker build -t vet-clinic .
docker run -p 3000:3000 --env-file .env vet-clinic

## GitHub

.gitignore, README.md, 3 коммита.
