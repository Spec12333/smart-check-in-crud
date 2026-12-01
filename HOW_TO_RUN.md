# Как запустить Smart Check-In

Локальный проект состоит из PostgreSQL в Docker, Express API и frontend на Next.js.
Запускай их в порядке: база данных → backend → frontend.
В коде подключены API и страницы для Users и Courses.

## Обычный запуск

Если зависимости уже установлены, `.env` настроен, Prisma Client сгенерирован
и база подготовлена, достаточно следующих шагов.

### Запуск PostgreSQL и backend в первом терминале

Перейди в корень проекта:

```bash
cd /home/sergey/smart-check-in-crud
```

На другом компьютере используй путь к своей копии проекта.

Запусти существующий контейнер и проверь готовность базы:

```bash
docker start crud-db
docker exec crud-db pg_isready -U postgres -d crud_app
```

Ожидаемый ответ проверки — `accepting connections`. После него запусти API:

```bash
npm run dev
```

Адрес API: <http://localhost:4000>. Оставь терминал открытым.

### Запуск frontend во втором терминале

```bash
cd /home/sergey/smart-check-in-crud/web
npm run dev
```

Открой <http://localhost:3000>. Если Next.js выбрал другой порт, используй адрес
из его вывода. Этот терминал тоже должен оставаться открытым.

Frontend отправляет запросы на `/api/v1`, а Next.js перенаправляет их на
`http://localhost:4000/api/v1`. Поэтому backend должен работать на порту `4000`
или нужно согласованно изменить `web/next.config.ts`.

## Подготовка после клонирования

Нужны Node.js 22.12 или новее в ветке 22, либо Node.js 24, npm и работающий Docker.
Команды ниже выполняются из корня проекта.

### Установка зависимостей

```bash
npm ci
npm --prefix web ci
```

В проекте два `package.json`, поэтому зависимости устанавливаются отдельно.
Оба `package-lock.json` должны храниться в Git.

### Переменные окружения

Если `.env` ещё нет, создай его из шаблона:

```bash
cp .env.example .env
```

Не перезаписывай уже настроенный `.env`. Замени `CHANGE_ME` в `DATABASE_URL`
на пароль существующего контейнера `crud-db`.

PostgreSQL доступен через порт `5433` на компьютере и порт `5432` внутри контейнера.
Системный PostgreSQL на порту `5432` останавливать не нужно.
Frontend в текущем варианте отдельного `.env` не требует.

### База данных

Сначала проверь, существует ли контейнер:

```bash
docker ps -a --filter name=crud-db
```

Если он существует, используй `docker start crud-db`. Не пересоздавай контейнер
или volume, чтобы исправить обычную остановку базы.

Только на новом компьютере, где `crud-db` отсутствует, можно создать контейнер:

```bash
docker volume create crud-postgres-data
docker run --name crud-db \
  --publish 127.0.0.1:5433:5432 \
  --env POSTGRES_USER=postgres \
  --env POSTGRES_PASSWORD=CHANGE_ME \
  --env POSTGRES_DB=crud_app \
  --volume crud-postgres-data:/var/lib/postgresql/data \
  --detach postgres:17-alpine
```

Перед выполнением замени `CHANGE_ME` на свой локальный пароль и укажи тот же
пароль в `.env`. При специальных символах в пароле учитывай URL-кодирование
в `DATABASE_URL` и правила кавычек shell. Эти настройки предназначены для локальной разработки.

Дождись `accepting connections`:

```bash
docker exec crud-db pg_isready -U postgres -d crud_app
```

### Prisma

Сгенерируй клиент, который не хранится в Git:

```bash
npx prisma generate
```

Для новой пустой базы примени существующие миграции:

```bash
npx prisma migrate deploy
```

Эта команда меняет структуру базы. Для существующей базы сначала проверь состояние:

```bash
npx prisma migrate status
```

Не запускай `prisma migrate reset` для обычного запуска проекта.
После подготовки переходи к разделу «Обычный запуск».

## Проверка работы

В отдельном терминале:

```bash
curl http://localhost:4000/health
curl http://localhost:4000/api/v1/users
curl http://localhost:4000/api/v1/courses
```

`/health` возвращает `{"status":"ok"}` и проверяет HTTP-сервер.
Запросы к Users и Courses дополнительно обращаются к базе данных.
В браузере доступны страницы `/users` и `/courses`.

Проверка TypeScript для backend запускается из корня:

```bash
npm run typecheck
```

Для frontend:

```bash
cd web
npx tsc --noEmit --incremental false
```

В текущем корневом `tsconfig.json` нет ограничения `include` для backend:
корневая проверка также захватывает `web/` и может выдавать ошибки из-за разных
настроек frontend и backend. Проверка frontend использует свой `web/tsconfig.json`.

## Остановка

Нажми `Ctrl+C` в терминале frontend и в терминале backend.
Если нужно остановить базу проекта:

```bash
docker stop crud-db
```

При следующем запуске используй `docker start crud-db`.

## Перед загрузкой в GitHub

В Git должны попасть исходники, оба `package.json` и `package-lock.json`,
Prisma schema и миграции, `.gitignore`, `.env.example` и документация.
`.env`, `node_modules/`, `generated/prisma/`, `.next/`, логи, дампы базы
и локальные ключи исключены правилами `.gitignore`.

Если внутри `web/` есть собственная папка `.git`, это отдельный репозиторий.
Чтобы хранить весь проект в одном GitHub-репозитории, сначала сохрани его историю
и реши, как объединить репозитории. Простое добавление вложенного репозитория
может записать только ссылку на коммит вместо исходников frontend.

Перед коммитом из корня общего репозитория проверь:

```bash
git status --short
git check-ignore -v .env node_modules/ generated/prisma/ web/.next/
git ls-files -- .env ':(glob)**/.env' ':(glob)**/.env.*'
git diff --cached --stat
```

Среди отслеживаемых env-файлов допустим только безопасный `.env.example`.
`.gitignore` не удаляет файлы из старых коммитов и не перестаёт отслеживать уже
добавленные файлы. Если настоящий секрет попадал в Git, его нужно заменить
и отдельно разобраться с историей.

Публикация исходников в GitHub и запуск API в интернете — разные действия.
Текущий CRUD предназначен для локального обучения; перед публичным размещением
API нужны аутентификация и проверка прав доступа.
