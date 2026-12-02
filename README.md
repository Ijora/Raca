# Raca — Account Manager

Локальный менеджер списка аккаунтов для Windows (Electron) и браузера.

- **Accounts** — список аккаунтов: добавить / изменить / удалить, статус, группа, заметки, поиск и фильтры, копирование логина и пароля в один клик.
- **Import / Export** — импорт из текста или .txt (`логин:пароль`, по одному на строку; уже существующие логины пропускаются), экспорт отфильтрованного списка в тот же формат.
- **Generator** — генератор ников (стили Mixed / Short / Natural / Gaming) и паролей (криптографически случайные).
- **Data** — бэкап всего списка в .json, восстановление (добавить новые или заменить всё), удаление всех аккаунтов.

Все данные лежат только на этом компьютере (localStorage приложения), никуда не отправляются. Пароли хранятся открытым текстом — не держите программу на чужом ПК.

## Запуск на Windows

1. Установите **Node.js LTS**: https://nodejs.org/en/download
2. Дважды кликните **START_HERE.bat** и выберите пункт:
   - `1` — установить зависимости (один раз);
   - `2` — открыть программу в окне;
   - `3` — открыть в браузере (http://127.0.0.1:5173);
   - `4` — собрать .exe (появится в папке `release`).

Или по отдельности: `setup.bat`, `run-app.bat`, `run-web.bat`, `build-exe.bat`.

## Команды

```bash
npm install              # зависимости
npm run dev              # веб-версия, http://127.0.0.1:5173
npm run electron:dev     # окно программы (Vite + Electron)
npm test                 # тесты (vitest)
npm run typecheck        # проверка типов
npm run build            # сборка в dist/
npm run electron:build:win   # .exe в release/ (установщик + portable)
```

## Сборка через GitHub Actions

Каждый push в `main` прогоняет проверку типов, тесты и сборку.
Чтобы получить .exe в Releases, создайте тег:

```bash
git tag v2.1.0
git push origin v2.1.0
```

## Структура

```
src/
  components/   Dashboard, Generator, DataPage, Sidebar
  store.ts      хранение, импорт/экспорт, бэкап
  generator.ts  генератор ников и паролей
  download.ts   сохранение и чтение файлов
electron/
  main.cjs      главный процесс Electron
  preload.cjs
tests/          тесты vitest
```

## Что исправлено в 2.1.0

- Electron падал при старте с `require is not defined in ES module scope`: в package.json стоит `"type": "module"`, а `electron/main.js` написан на `require`. Файлы переименованы в `.cjs`.
- Сборка .exe останавливалась на `Package "electron" is only allowed in "devDependencies"` — пакеты перенесены в devDependencies.
- Собранный .exe грузил `localhost:5173` вместо встроенных файлов (в .exe нет `NODE_ENV`) — теперь режим определяется по `app.isPackaged`.
- `setup.bat` всегда завершался до `npm install`: скобка в строке `echo ... (Long Term Support)` закрывала блок `if`. Все .bat переписаны, сохранены с переводами строк CRLF (с LF у cmd ломаются `goto` и метки).
- Dev-сервер слушает `127.0.0.1` (раньше `0.0.0.0` открывал его всей локальной сети, а `localhost` в Node 18+ мог вешать `wait-on`).
- `package-lock.json` был в .gitignore, из-за чего `npm ci` в GitHub Actions падал.
- Убраны неиспользуемые зависимости (supabase, recharts, framer-motion и др.).
- Повреждённые данные в localStorage больше не роняют приложение в белый экран.
