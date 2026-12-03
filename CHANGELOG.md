# Changelog

## 1.0.0 — first public release

**Hosting**
- Websites: static / React, PHP and Node.js, each on its own port
- GitHub deploy with build command, output folder and auto-deploy (polls every 5 min)
- Domains: instant `trycloudflare.com` links and Cloudflare Tunnel for your own domain (HTTPS)
- Environment variables per site (`.env` editor, paste a whole file)
- Databases: one-click database + user, phpMyAdmin
- App store: WordPress, Adminer, Node API starter, landing page

**Monitoring**
- Dashboard with RAM / swap history, storage, traffic and service health
- Uptime monitor (every minute) with 24 h status strips and response times
- Visitor analytics from nginx logs: pages, referrers, countries, devices, browsers, 404s
- Phone health: battery and temperature (Termux:API) with alerts
- Telegram alerts and an in-panel notification bell
- Watchdog with health checks for nginx, MariaDB and PHP

**Tools**
- File manager with drag-and-drop upload, code editor, zip / unzip
- Web terminal (ttyd) behind the panel login
- Cron jobs with presets and next-run preview
- Backups with schedules and retention
- Log viewer with search, level filter and live mode
- Self-update from GitHub with automatic rollback; Termux package updates

**Security**
- Multi-user with admin / developer / viewer roles
- Two-factor login (TOTP) with recovery codes
- Activity log, SSH login history, session management

**Install**
- One-command installer for Termux with Tailscale / Wi-Fi / phone-only modes
- `panel` command, auto-start script for Termux:Boot, uninstaller
