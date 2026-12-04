<div align="center">

<img src="docs/banner.svg" alt="Aru Phone Panel — turn your Android phone into a web server" width="100%">

<br>

**A beautiful hosting control panel that runs on your Android phone.**<br>
Host websites, databases and apps from the phone in your pocket — and manage it all from any browser.

<br>

[![License: MIT](https://img.shields.io/badge/license-MIT-3cc4a8?style=flat-square)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Android%20·%20Termux-1c1b18?style=flat-square&logo=android&logoColor=3cc4a8)](#-what-you-need)
[![No root](https://img.shields.io/badge/root-not%20needed-e8935a?style=flat-square)](#-what-you-need)
[![Node](https://img.shields.io/badge/node-%E2%89%A518-1c1b18?style=flat-square&logo=nodedotjs)](https://nodejs.org)
[![Stars](https://img.shields.io/github/stars/AryaBandhu/Aru-phone-panel?style=flat-square&color=e8935a)](https://github.com/AryaBandhu/Aru-phone-panel/stargazers)

[**Install**](#-install-in-3-steps) · [**Features**](#-features) · [**Screenshots**](#-screenshots) · [**Help**](#-troubleshooting) · [**हिंदी गाइड**](#-हिंदी-में-गाइड)

</div>

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/overview-dark.png">
  <img alt="Aru Phone Panel dashboard" src="docs/screenshots/overview-light.png">
</picture>

<br>

## 🤔 What is this?

Old Android phone lying in a drawer? It's a tiny, silent, battery-backed server.

**Aru Phone Panel** turns it into one with **a single command**. You get a cPanel / Hostinger-style dashboard — but it runs on the phone itself, with **no root** and **no Docker**. Open it from your laptop over [Tailscale](https://tailscale.com), deploy a React app from GitHub, give it your own domain with free HTTPS, and watch the visitors come in.

> 💡 **Who is it for?** Students, hobbyists and makers who want to host portfolios, side projects, WordPress blogs, small APIs or demos — for free, on hardware they already own.

<br>

## ✨ Features

<table>
<tr>
<td width="50%" valign="top">

**🌐 Hosting**
- **Websites** — static, React/Vite, PHP and Node.js, each on its own port
- **GitHub deploy** — clone, build and go live; auto-deploy, history and one-click **rollback**
- **Domains + HTTPS** — instant public link or your own domain via Cloudflare Tunnel
- **Environment variables** — `.env` editor per site
- **Databases** — MariaDB with one-click database + user, **import / export** `.sql`, phpMyAdmin included
- **App store** — WordPress, Adminer, Node API & landing-page starters

</td>
<td width="50%" valign="top">

**📊 Monitoring**
- **Live dashboard** — RAM, storage, traffic, service health
- **Uptime monitor** — every minute, 24 h status strip, response times
- **Visitor analytics** — pages, referrers, countries, devices — no tracking scripts
- **Phone health** — battery %, temperature, alerts before it overheats
- **Telegram alerts** — site down, crash, low battery, failed logins
- **Watchdog** — restarts crashed or frozen services automatically

</td>
</tr>
<tr>
<td valign="top">

**🛠️ Tools**
- **File manager** — upload (drag & drop), code editor, zip / unzip, **recycle bin**
- **Web terminal** — a real Termux shell in your browser
- **Cron jobs** — schedules with a "next run" preview
- **Backups** — sites & databases, on a schedule, with retention and one-click **restore**
- **Storage cleanup** — find big files, caches and old logs, free space safely
- **Logs** — every log in one place, with search and live mode
- **Self-update** — panel updates from GitHub with automatic rollback
- **AI Chat** — one-click install of **Hermes Agent**, then chat with an AI that can check and fix your server

</td>
<td valign="top">

**🔐 Security & UX**
- **Multi-user** — admin / developer / viewer roles
- **Two-factor login** (TOTP) with recovery codes
- **Activity log**, login history, signed-in sessions
- **SSH keys** page and **auto IP block** after repeated failed SSH logins
- **Light / dark / system** theme, 6 accent colours
- **Command menu** (`Ctrl K`), welcome tour, works great on mobile
- Nothing is exposed to the internet unless **you** choose to

</td>
</tr>
</table>

<br>

## 📸 Screenshots

| | |
|:-:|:-:|
| <img src="docs/screenshots/websites.png" alt="Websites"> **Websites** | <img src="docs/screenshots/analytics.png" alt="Analytics"> **Visitor analytics** |
| <img src="docs/screenshots/monitoring.png" alt="Monitoring"> **Uptime monitoring** | <img src="docs/screenshots/files.png" alt="File manager"> **File manager** |
| <img src="docs/screenshots/domains.png" alt="Domains"> **Domains + HTTPS** | <img src="docs/screenshots/apps.png" alt="Apps"> **Apps & one-click store** |
| <img src="docs/screenshots/services.png" alt="Services"> **Services + watchdog** | <img src="docs/screenshots/security.png" alt="Security"> **Security & activity** |
| <img src="docs/screenshots/backups.png" alt="Backups"> **Scheduled backups** | <img src="docs/screenshots/cron.png" alt="Cron jobs"> **Cron jobs** |
| <img src="docs/screenshots/settings-users.png" alt="Users"> **Users & roles** | <img src="docs/screenshots/settings-appearance.png" alt="Appearance"> **Themes & accents** |

<div align="center">
<img src="docs/screenshots/mobile-overview.jpg" alt="Mobile — light" width="260">
&nbsp;&nbsp;&nbsp;
<img src="docs/screenshots/mobile-monitoring.jpg" alt="Mobile — dark" width="260">
<br><sub>Works great on a phone too.</sub>
</div>

<br>

## 📱 What you need

| | App | Needed? | Why |
|:-:|---|:-:|---|
| ⌨️ | **Termux** — [F-Droid](https://f-droid.org/packages/com.termux/) · [GitHub](https://github.com/termux/termux-app/releases) · [Play Store](https://play.google.com/store/apps/details?id=com.termux) | ✅ **Yes** | The Linux environment the panel runs in |
| 🔒 | **Tailscale** — [Play Store](https://play.google.com/store/apps/details?id=com.tailscale.ipn) · [all devices](https://tailscale.com/download) | ⭐ Recommended | Open the panel from your PC/phone anywhere, privately. Free. |
| 🔋 | **Termux:API** — [F-Droid](https://f-droid.org/packages/com.termux.api/) | Optional | Battery & temperature widget |
| 🚀 | **Termux:Boot** — [F-Droid](https://f-droid.org/packages/com.termux.boot/) | Optional | Start everything automatically when the phone restarts |

**Phone:** Android 7 or newer, ~2 GB RAM, ~1.5 GB free storage. **No root.**

> [!IMPORTANT]
> Install **Termux:API** and **Termux:Boot** from the **same store as Termux** (all from F-Droid, or all from GitHub/Play). Mixing stores doesn't work — Android rejects them.

<br>

## 🚀 Install in 3 steps

### Step 1 — On the phone: install the apps

1. Install **Termux** (links above) and open it once.
2. Install **Tailscale**, sign in, and switch it **on**.<br>
   <sub>Skip this if you only want to use the panel on the phone itself or on your home Wi-Fi.</sub>

### Step 2 — On the phone: paste one command in Termux

```bash
curl -fsSL https://raw.githubusercontent.com/AryaBandhu/Aru-phone-panel/main/install.sh | bash
```

> **Tip:** open this README on your phone, long-press the command to copy it, then long-press inside Termux → **Paste**.

The installer does everything — packages, nginx, PHP, MariaDB, phpMyAdmin, the panel, passwords and the `panel` command. It takes **10–15 minutes** the first time. It asks you one question:

```text
[5/9] Choosing where you open the panel from

    1) Tailscale  (recommended) — open it from your own PC/phone anywhere.  100.x.y.z
    2) Wi-Fi      — anyone on the same Wi-Fi can reach the login page.     192.168.1.20
    3) This phone only — safest; open it in the phone's browser.

  ? Choose 1, 2 or 3 [1]:
```

When it finishes you'll see your link and password:

```text
  ┌────────────────────────────────────────────────────────┐
  │  Aru Phone Panel is ready 🎉
  │
  │  Open:      http://100.x.y.z:8000
  │  Username:  admin
  │  Password:  ••••••••••••
  │
  │  phpMyAdmin   http://100.x.y.z:8082   admin / ••••••••
  │  Files app    http://100.x.y.z:8080   admin / ••••••••
  └────────────────────────────────────────────────────────┘
```

### Step 3 — On your PC: open the link

1. Install **[Tailscale](https://tailscale.com/download)** on your PC and sign in with **the same account**.
2. Open `http://100.x.y.z:8000` in your browser and sign in.
3. Go to **Settings → Account** and change your password. Done! 🎉

> [!TIP]
> **Keep it running:** Android settings → Apps → **Termux** → Battery → **Unrestricted**. Otherwise Android may close Termux after a while.

<br>

## 🧰 The `panel` command

Everything is one command away inside Termux:

| Command | What it does |
|---|---|
| `panel` | Start everything and show the links |
| `panel status` | What's running + links |
| `panel stop` / `panel restart` | Stop or restart all services |
| `panel logs` | Live logs (Ctrl+C to exit) |
| `panel password` | Show the first-login passwords |
| `panel update` | Get the newest version from GitHub |
| `panel reset-password` | New password for the owner account |
| `panel reset-2fa` | Turn off 2-step login if you lost your authenticator |
| `panel unblock <ip|all>` | Remove an IP that auto-block locked out |
| `panel uninstall` | Remove the panel (asks before deleting any data) |

<br>

## 🌍 Put a site on the internet (free HTTPS)

**Instant link (no account):** Websites → your site → **Domain** → *Create public link*. You get `https://something.trycloudflare.com` in a few seconds.

**Your own domain** (`shop.yourname.com`):
1. Add your domain to a free [Cloudflare](https://dash.cloudflare.com) account.
2. **Zero Trust → Networks → Tunnels → Create a tunnel** (type *Cloudflared*). Copy the **token**.
3. In the panel: **Domains → Cloudflare tunnel → paste the token → Connect**.
4. Back in Cloudflare, add a **Public Hostname**: `shop.yourname.com` → `HTTP` → `127.0.0.1:PORT` (the panel shows the port).

Only the sites you map are public. The panel itself never is.

<br>

## 🔌 Access modes

| Mode | Who can open the panel | When to pick it |
|---|---|---|
| **Tailscale** ⭐ | Only your own devices signed into your Tailscale account — from anywhere | Almost always |
| **Wi-Fi** | Anyone on the same Wi-Fi network (they still need the password) | Home network, no Tailscale |
| **This phone only** | Only the phone's own browser | Testing, maximum safety |

Change it any time by running the install command again — your data is kept.

<br>

## 🏗️ How it works

```mermaid
flowchart LR
  PC["💻 Your PC / phone<br/>browser"] -- Tailscale --> Panel
  Visitors["🌍 Visitors"] -- "Cloudflare Tunnel (HTTPS)" --> Nginx
  subgraph Phone["📱 Android phone · Termux · no root"]
    Panel["Aru Phone Panel<br/>(Node.js, :8000)"]
    PM2["pm2<br/>keeps everything alive"]
    Nginx["nginx<br/>sites :8101+"]
    PHP["PHP-FPM"]
    DB[("MariaDB")]
    Node["Node apps"]
    Panel --> PM2
    PM2 --> Nginx & PHP & DB & Node
    Nginx --> PHP & Node
  end
```

- **No frameworks, no build step.** The panel is plain Node.js (no npm dependencies) and vanilla JS with hand-drawn SVG charts.
- Your data lives in `~/sites`, `~/backups` and `~/panel-data` — never inside the code folder, so updates are safe.

<br>

## 🔐 Security

- Every page needs a login; add **two-factor login** in Settings → Account.
- Passwords are hashed with **scrypt**; sessions are HttpOnly + SameSite=Strict cookies.
- MariaDB only listens on the phone itself; `root` gets a random password.
- The web terminal is admin-only and only reachable through the panel.
- With **Tailscale mode**, nothing is reachable from the public internet.
- Found a problem? Please open an issue (see [SECURITY.md](SECURITY.md)).

<br>

## 🔋 Keep it running 24/7

| Do this | Why |
|---|---|
| Battery → **Unrestricted** for Termux | Android won't kill it in the background |
| Install **Termux:Boot** and open it once | Panel starts again after a phone restart |
| Keep the phone **plugged in** and somewhere cool | The panel warns you above 41 °C |
| *(Android 12+, optional)* turn off the phantom-process limit | Lets big installs/builds (n8n, large `npm install`) finish |

<details>
<summary><b>How to turn off the phantom-process limit (Android 12+)</b></summary>

<br>

**Android 14 and newer:** Settings → Developer options → enable **Disable child process restrictions**.

**Android 12 / 13:** connect the phone to a PC with USB debugging on, then run:

```bash
adb shell "/system/bin/device_config set_sync_disabled_for_tests persistent"
adb shell "/system/bin/device_config put activity_manager max_phantom_processes 2147483647"
```

</details>

<br>

## 🧯 Troubleshooting

| Problem | Fix |
|---|---|
| Link doesn't open from my PC | Tailscale must be **on** on both devices, same account. In Termux run `panel status`. |
| Panel stopped after a while | Battery → **Unrestricted** for Termux. Then run `panel`. |
| Phone restarted, nothing works | Open Termux and run `panel` (or install Termux:Boot for auto-start). |
| "Wrong username or password" | `panel password` shows the first password; `panel reset-password` makes a new one. |
| Lost my authenticator app | Use a recovery code, or run `panel reset-2fa` in Termux. |
| Install stopped half-way | Just run the same command again — it continues. Details: `~/aru-install.log`. |
| A big install/build gets killed | See *phantom-process limit* above. |
| Battery widget missing | Install **Termux:API** from the same store as Termux. |

<br>

## 🔄 Update & uninstall

```bash
panel update        # or: Settings → Updates → Update now
panel uninstall     # asks before deleting websites, backups or databases
```

<br>

## 🗺️ Roadmap

- [x] One-click backup **restore**
- [ ] Off-phone backups (Google Drive / S3)
- [x] Deploy **rollback**
- [ ] GitHub webhooks
- [ ] Password-protect a site, redirects, custom 404
- [x] Database import / export
- [x] AI Chat with Hermes Agent
- [ ] Database query runner
- [ ] Hindi interface 🇮🇳
- [ ] Install as an app (PWA)

Ideas? [Open an issue](https://github.com/AryaBandhu/Aru-phone-panel/issues) — PRs welcome!

<br>

## 🇮🇳 हिंदी में गाइड

**Aru Phone Panel** आपके Android फ़ोन को एक वेब सर्वर बना देता है — बिना root, बिना Docker। वेबसाइट, डेटाबेस, GitHub deploy, अपना domain (HTTPS के साथ), monitoring — सब एक सुंदर पैनल से।

**इंस्टॉल कैसे करें (3 स्टेप):**

1. फ़ोन में **Termux** इंस्टॉल करें और एक बार खोलें। **Tailscale** भी इंस्टॉल करके लॉगिन करें और ON करें।
2. Termux में यह एक कमांड पेस्ट करें और Enter दबाएँ (10–15 मिनट लगेंगे):
   ```bash
   curl -fsSL https://raw.githubusercontent.com/AryaBandhu/Aru-phone-panel/main/install.sh | bash
   ```
   बीच में पूछे तो **1 (Tailscale)** चुनें।
3. आख़िर में जो लिंक और पासवर्ड दिखे, उसे अपने PC के browser में खोलें (PC में भी उसी अकाउंट से Tailscale ON होना चाहिए)। लॉगिन करके **Settings → Account** में पासवर्ड बदल लें।

**ज़रूरी:** Android Settings → Apps → Termux → Battery → **Unrestricted** कर दें, वरना Android Termux को बंद कर देगा।
फ़ोन restart होने के बाद Termux खोलकर बस `panel` लिखें — सब फिर से चालू हो जाएगा।

<br>

## 🤝 Contributing

Bug reports, ideas and pull requests are very welcome.

1. Fork the repo and create a branch.
2. Run the panel on your PC with fake data — no phone needed:
   ```bash
   cd panel && PANEL_DEMO=1 PANEL_HOST=127.0.0.1 PANEL_PORT=8000 node server.js
   ```
   The first-login password is written to `~/panel-data/credentials.txt`.
3. Open a pull request with a short description and a screenshot.

<br>

## 👤 Author

<div align="center">

<b>Made with ♥ by Arya Bandhu</b>

[![GitHub](https://img.shields.io/badge/GitHub-AryaBandhu-1c1b18?style=for-the-badge&logo=github)](https://github.com/AryaBandhu)
[![YouTube](https://img.shields.io/badge/YouTube-Aru%20Code-ff0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/@Aru_code)
[![Instagram](https://img.shields.io/badge/Instagram-aru__code-e4405f?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/aru_code/)

If this project helped you, please give it a ⭐ — it really helps!

</div>

<br>

## 📄 License

[MIT](LICENSE) © 2026 Arya Bandhu — free to use, change and share.

<sub>Aru Phone Panel is not affiliated with Termux, Tailscale, Cloudflare, cPanel or Hostinger. Termux, Tailscale and Cloudflare are trademarks of their respective owners.</sub>
