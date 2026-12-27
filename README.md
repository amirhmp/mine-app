# معدن هوشمند

نیازمند Node.js 18 یا بالاتر.

```bash
npm install
npm run dev      # اجرا
npm run build    # خروجی در dist
```

- واحدها: `src/data/stations.js`
- صحنه‌ها و سناریوها: `src/data/story.js`
- صحنهٔ سه‌بعدی: `src/three/build.js`

همهٔ عددها مثال فرضی‌اند.

- راهنمای ساخت صحنه‌های ایزومتریک (skill): `.claude/skills/isometric-scene/SKILL.md`

## Docker

```bash
cp .env.example .env
docker compose up -d --build     # http://localhost:8080
```

## انتشار نسخه

```bash
npm run release              # یا: patch / minor / major
git push --follow-tags       # GitHub Actions ایمیج را روی ghcr.io می‌سازد
```

روی سرور، کنار `docker-compose.prod.yml` یک فایل `.env` بگذارید:

```bash
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d
```

در Nginx Proxy Manager: آدرس `smart-mine`، پورت `3313`، پروتکل `http`.
