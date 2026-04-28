# NeoLink

NeoLink — статическое веб-приложение для отправки ссылок с телефона на телевизор.

Проект теперь рассчитан на GitHub Pages: frontend работает как обычный static site, а realtime-синхронизация между телефоном и TV идёт через Firebase Realtime Database.

## Локальный запуск

1. Установите зависимости:

   ```bash
   npm install
   ```

2. Создайте файл `.env` по примеру `.env.example`:

   ```text
   VITE_FIREBASE_DATABASE_URL=https://YOUR_PROJECT_ID-default-rtdb.europe-west1.firebasedatabase.app
   ```

3. Запустите dev-сервер:

   ```bash
   npm run dev
   ```

4. Откройте:

   ```text
   http://localhost:5173/#/tv
   ```

## GitHub Pages

1. Залейте проект на GitHub.
2. В репозитории откройте `Settings` → `Pages` → `Build and deployment` → `GitHub Actions`.
3. В `Settings` → `Secrets and variables` → `Actions` → `Variables` добавьте:

   ```text
   VITE_FIREBASE_DATABASE_URL
   ```

4. Значение переменной — URL вашей Firebase Realtime Database.
5. Сделайте push в ветку `main`.
6. GitHub Actions соберёт проект и опубликует `dist`.

TV-страница будет:

```text
https://USERNAME.github.io/REPOSITORY/#/tv
```

Мобильная страница открывается автоматически по QR-code:

```text
https://USERNAME.github.io/REPOSITORY/#/send/ROOMID
```

## Firebase Rules

Для тестового запуска можно использовать такие правила Realtime Database:

```json
{
  "rules": {
    "rooms": {
      "$roomId": {
        ".read": true,
        ".write": true
      }
    }
  }
}
```

Для публичного продукта правила стоит ужесточить.

## Что внутри

- React + TypeScript + Vite.
- Tailwind CSS.
- `qrcode.react`.
- Firebase Realtime Database REST streaming.
- GitHub Actions workflow для Pages.

## Безопасное открытие

NeoLink открывает внешние страницы в iframe с `sandbox` и `referrerPolicy="no-referrer"`.
Клиентский фильтр блокирует известные рекламные и трекинговые домены из массива `blockedDomains`.

Если сайт запрещает iframe через DRM, CORS или `X-Frame-Options`, NeoLink показывает кнопку открытия в новом окне.
