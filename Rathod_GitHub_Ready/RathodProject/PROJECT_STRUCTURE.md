# Eventora - Project Structure (for explaining to sir)

Every type of code is in its own file. Nothing is mixed.

| Part | File(s) | What it does |
|------|---------|--------------|
| Web server (Python / Flask) | `app.py` | All pages/API routes: login, register, events, payments, admin |
| Settings (Python) | `config.py` | Paths, admin account, Razorpay keys |
| Database code (Python + SQL) | `database.py` | Opens SQLite database, read/write helper functions |
| Database tables (SQL) | `schema.sql` | Only SQL: CREATE TABLE for users, kv, uploads, reset_tokens, payment_attempts |
| Main page (HTML) | `templates/index.html` | Page shell only (no JS / CSS inside) |
| Page parts (HTML) | `templates/pages/*.html`, `templates/components/*.html` | Home, Events, About, Contact, modals, navbar... |
| Design (CSS) | `static/css/common.css`, `static/css/dialogs.css`, `static/css/pages/*.css` | All styling, one CSS file per page |
| Logic (JavaScript) | `static/js/app.js` | Main website logic (login, dashboards, events) |
| Popups (JavaScript) | `static/js/dialogs.js` | Premium popup boxes for errors / confirm / password |
| Other JS | `static/js/eventora-api.js`, `theme-init.js`, `tailwind-config.js`, `menu-guards.js`, `sidebar-router.js` | API helper, theme, menu behaviour |
| Start (Windows) | `run.bat` | One double-click: installs, starts server, opens browser |

## Security points you can tell sir
- Passwords are stored as hashes (never plain text).
- Forgot password needs the registered email AND mobile number, with a 5-tries-per-15-minutes limit.
- Normal users can never open the Admin dashboard (checked in the server and in the page).
