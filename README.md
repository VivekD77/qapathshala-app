# QA Pathshala – Website + Free Demo API

Same structure as the ecommerce testing app: HTML/JS frontend, Node.js + Express backend, MySQL database.

```
qapathshala-app/
├── backend/   server.js, db.js, routes/demoRequests.js, middleware/, validate.js
├── database/  schema.sql
├── frontend/  index.html (website + demo form), admin.html (view leads), hero.jpg
└── postman/   API collection
```

## Run
1. Install Node.js 20+ and MySQL 8.
2. In MySQL Workbench run `database/schema.sql`.
3. `cd backend && cp .env.example .env` and fill DB password + ADMIN_API_KEY.
4. `npm install` then `npm start`.
5. Website: http://localhost:3000  — Admin: http://localhost:3000/admin.html (enter ADMIN_API_KEY).

## API
| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/demo-requests | public (10/15 min per IP) | Save Free Demo form |
| GET | /api/demo-requests?status=&course= | `x-admin-key` | List leads |
| PATCH | /api/demo-requests/:id/status | `x-admin-key` | NEW / CONTACTED / ENROLLED / NOT_INTERESTED |
| GET | /api/health | public | DB connection check |

Check leads in SQL: `SELECT * FROM qapathshala.demo_requests ORDER BY created_at DESC;`

## WhatsApp alert (7767983092)
Every new demo request is saved to MySQL first, then a WhatsApp message goes to `NOTIFY_WHATSAPP_TO` (set to 917767983092 in `.env.example`). If WhatsApp fails, the form still succeeds and the error is logged.

**Option A – CallMeBot (free, quickest, works with a personal number)**
1. From WhatsApp number 7767983092, add contact +34 621 331 709 (verify the current number on callmebot.com) and send: `I allow callmebot to send me messages`
2. You get a reply with an API key. Put it in `.env`: `NOTIFY_PROVIDER=callmebot`, `CALLMEBOT_API_KEY=...`
(Check callmebot.com for the current bot number/steps; it is a third-party free service, fine for low volume.)

**Option B – Meta WhatsApp Business Cloud API (official, for production)**
Set `NOTIFY_PROVIDER=cloud`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TOKEN`. WhatsApp only allows free-text messages within 24h of the recipient messaging your business number, so create an approved template with 4 variables (name, phone, email, course) and set `WHATSAPP_TEMPLATE_NAME`.

## Deploy note
If the frontend is hosted separately (e.g. static host), set `API_BASE` in `frontend/index.html` to your backend URL.
