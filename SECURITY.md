# Security

Aru Phone Panel can run code, manage files and open a terminal on your phone, so please treat it like any server admin panel.

## Good practice

- Use **Tailscale mode** (the default). Then the panel is only reachable from your own devices.
- Change the first password right after installing, and turn on **two-step login** (Settings → Account).
- Only give the **developer** role to people you trust: build and start commands run real code.
- Never map the panel port (8000), phpMyAdmin (8082) or the file app (8080) to a public domain.

## Where secrets live (on the phone, never in this repository)

| File | Contains |
|---|---|
| `~/panel-data/panel.json` | users (scrypt-hashed passwords), 2FA secrets, alert settings |
| `~/panel-data/credentials.txt` | first-login passwords (delete them once changed) |
| `~/.my.cnf` | MariaDB root password |

All are created with `600` permissions.

## Reporting a problem

Please open an issue **without** exploit details and ask for a private contact, or message the author on LinkedIn (see the README). I'll reply as soon as I can.
