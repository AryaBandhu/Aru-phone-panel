# Contributing

Bug reports, ideas and pull requests are very welcome — thank you for helping! 🙏

## Reporting a bug or an idea

Open an issue and pick the **Bug report** or **Feature request** template.
For anything security-related, please follow [SECURITY.md](SECURITY.md) instead of
posting the details in public.

## Working on the code

1. Fork the repo and create a branch for your change.
2. You don't need a phone to develop — the panel runs on a PC with fake data:

   ```bash
   cd panel && PANEL_DEMO=1 PANEL_HOST=127.0.0.1 PANEL_PORT=8000 node server.js
   ```

   The first-login password is written to `~/panel-data/credentials.txt`.

3. Open a pull request with a short description and, for UI changes, a screenshot.

## House rules

- **No new dependencies.** The panel is plain Node.js (built-in modules only) and
  vanilla JS/CSS — no frameworks, no build step. Please keep it that way.
- **Keep data out of the repo.** Sites, backups and panel data live in `~/sites`,
  `~/backups` and `~/panel-data` on the phone — never commit them, or any
  passwords, tokens or credentials.
- **Match the voice.** User-facing text is friendly, plain English, and explains
  the "why", not just the "what" — look at the README for the tone.
- Small, focused PRs are easier to review than one big one.
