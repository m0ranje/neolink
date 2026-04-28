# Деплой NeoLink на GitHub Pages

NeoLink работает на GitHub Pages без Node.js backend.

Архитектура:

```text
TV page on GitHub Pages <-> Firebase Realtime Database <-> Phone page on GitHub Pages
```

## 1. Создайте Firebase проект

1. Откройте Firebase Console.
2. Создайте проект.
3. Создайте Realtime Database.
4. Скопируйте Database URL, например:

   ```text
   https://your-project-default-rtdb.europe-west1.firebasedatabase.app
   ```

## 2. Настройте Firebase Rules

Для проверки:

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

## 3. Залейте проект на GitHub

Не загружайте:

```text
node_modules/
dist/
logs/
release-archives/
```

## 4. Добавьте переменную GitHub Actions

В репозитории:

```text
Settings -> Secrets and variables -> Actions -> Variables -> New repository variable
```

Название:

```text
VITE_FIREBASE_DATABASE_URL
```

Значение:

```text
https://your-project-default-rtdb.europe-west1.firebasedatabase.app
```

## 5. Включите Pages

```text
Settings -> Pages -> Build and deployment -> GitHub Actions
```

После push в `main` workflow `.github/workflows/pages.yml` соберёт и опубликует сайт.

## 6. Открывайте

TV:

```text
https://USERNAME.github.io/REPOSITORY/#/tv
```

Телефон получает ссылку из QR-code.
