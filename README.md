# Production Project v8

Ручной-first AI sales workflow для Японии.  
Цель: находить лучшие салоны и клиники, готовить тебе персонализированные сообщения, а ты отправляешь первый контакт вручную и ведёшь клиента дальше через dashboard.

## Что делает проект сейчас

- ищет лидов через **Google Maps API**, если задан `GOOGLE_MAPS_API_KEY`
- если ключа нет или лимит исчерпан, создаёт **Yahoo! Japan query links** для ручного поиска
- вытаскивает с сайта:
  - email
  - Instagram
  - LINE
  - contact form
- считает score
- определяет лучший канал:
  - Instagram
  - website contact
  - LINE
  - email
- готовит первое сообщение на японском
- складывает лидов в **manual send queue**
- даёт dashboard с русскими кнопками:
  - Скопировать сообщение
  - Открыть Instagram
  - Открыть сайт
  - Отметить: отправил
  - Пропустить
  - Не писать
- принимает ответ клиента вручную и предлагает следующий reply

## Почему v8 лучше прошлой версии

- добавлены **жёсткие лимиты на Google Maps API**
- лимиты читаются из `.env`
- запросы в Google считаются в `data/api-usage.json`
- можно безопасно тестировать и не выйти за free usage
- manual queue и dashboard готовы к реальному тесту

## Целевые ниши

- маникюрный салон
- салон наращивания ресниц
- косметологический салон
- небольшие клиники красоты
- парикмахерские

## Целевые районы

- Tokyo
- Shibuya
- Shinjuku
- Ikebukuro
- Yokohama

## Команды

### 1. Инициализация
```bash
npm run init
```
Создаёт папки и базовые JSON-файлы.

### 2. Проверка env
```bash
npm run env:check
```
Показывает, видит ли проект ключи и лимиты.

### 3. Основной запуск
```bash
npm run start
```
Запускает capture и собирает manual queue.

### 4. Реальный захват лидов по Tokyo
```bash
npm run capture:tokyo
```
Использует Google Maps API, если есть ключ.  
Если ключа нет, создаёт Yahoo! Japan query artifacts и demo fallback.

### 5. Dashboard
```bash
npm run server
```
Открыть:
```text
http://localhost:3000
```

### 6. CSV выгрузка для ручной отправки
```bash
npm run export:manual
```

## Что нужно сделать перед реальным тестом

1. Открой `.env`
2. Добавь:
```env
GOOGLE_MAPS_API_KEY=твой_ключ
```
3. Убедись, что лимиты стоят безопасно:
```env
MAX_REQUESTS_PER_DAY=50
MAX_REQUESTS_PER_MINUTE=5
MAX_LEADS_PER_DAY=150
MIN_LEAD_SCORE=75
```

## Как ты будешь работать каждый день

1. Запускаешь:
```bash
npm run capture:tokyo
npm run export:manual
npm run server
```
2. Открываешь dashboard
3. Открываешь Instagram / сайт
4. Копируешь сообщение
5. Отправляешь вручную
6. Жмёшь `Отправил`
7. Если клиент ответил — вставляешь ответ в dashboard
8. Система предлагает следующий reply

## Где лежат данные

- `data/leads.json` — все лиды
- `data/manual-send-queue.json` — очередь на ручную отправку
- `data/manual-send-queue.csv` — CSV для Excel
- `data/replies.json` — ответы клиентов
- `data/search-artifacts.json` — Yahoo query artifacts
- `data/api-usage.json` — учёт запросов к Google API

## Что ещё не сделано полностью автоматически

- автоотправка Instagram DM
- автоотправка через website forms
- полноценный proposal / contract pipeline
- постпродажный handoff

Сейчас это лучший режим для безопасного теста:
система делает тяжёлую часть, а ты вручную отправляешь и принимаешь решение.
