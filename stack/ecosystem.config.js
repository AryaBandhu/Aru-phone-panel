// PM2 services for Aru Phone Panel.
// Start everything:   pm2 start ~/Aru-phone-panel/stack/ecosystem.config.js
// Settings come from ~/panel-data/install.env (written by install.sh).
const fs = require('fs');
const path = require('path');

const P = process.env.PREFIX || '/data/data/com.termux/files/usr';
const H = process.env.HOME || '/data/data/com.termux/files/home';
const APP = path.resolve(__dirname, '..');

const env = {};
try {
  for (const line of fs.readFileSync(path.join(H, 'panel-data', 'install.env'), 'utf8').split('\n')) {
    const m = /^\s*([A-Z_]+)=(.*)$/.exec(line);
    if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
} catch { /* not installed yet */ }

const BIND = env.PANEL_HOST || '127.0.0.1'; // address the web UIs listen on
const LINK = env.PANEL_LINK_HOST || BIND;    // address shown in links
const PORT = env.PANEL_PORT || '8000';
const L = (n) => ({ out_file: `${H}/panel-data/logs/${n}.out.log`, error_file: `${H}/panel-data/logs/${n}.err.log`, merge_logs: true });

const apps = [
  { name: 'nginx', script: `${P}/bin/nginx`, args: ['-g', 'daemon off;'], interpreter: 'none', autorestart: true, ...L('nginx') },
  { name: 'php-fpm', script: `${P}/bin/php-fpm`, args: ['-F', '-d', 'opcache.enable=0', '-d', `mysqli.default_socket=${P}/var/run/mysqld.sock`, '-d', `pdo_mysql.default_socket=${P}/var/run/mysqld.sock`], interpreter: 'none', ...L('php-fpm') },
  { name: 'mariadb', script: `${P}/bin/mariadbd`, args: [`--datadir=${P}/var/lib/mysql`], interpreter: 'none', kill_timeout: 15000, ...L('mariadb') },
  { name: 'filebrowser', script: `${P}/bin/filebrowser`, args: ['-d', `${H}/.filebrowser/fb.db`, '-r', H, '-a', BIND, '-p', '8080'], interpreter: 'none', ...L('filebrowser') },
  { name: 'panel', script: `${APP}/panel/server.js`, env: { PANEL_HOST: BIND, PANEL_LINK_HOST: LINK, PANEL_PORT: PORT, PANEL_REPO: env.PANEL_REPO || '' }, ...L('panel') },
  // Web terminal: only on the phone's loopback; the panel proxies it behind its own login
  { name: 'terminal', script: `${P}/bin/ttyd`, args: ['-i', 'lo', '-p', '7681', '-b', '/terminal', '-W', '-t', 'fontSize=14', '-t', 'cursorBlink=true', '-t', 'theme={"background":"#121211","foreground":"#edebe5","cursor":"#3cc4a8","selectionBackground":"#2b2a27"}', `${P}/bin/bash`, '-l'], interpreter: 'none', cwd: H, autorestart: true, ...L('terminal') },
  { name: 'ssh-logger', script: `${APP}/stack/ssh-logger.sh`, interpreter: 'bash', ...L('ssh-logger') },
];
// optional: VS Code in the browser, only if code-server is installed
if (fs.existsSync(`${P}/bin/code-server`)) apps.push({ name: 'code-server', script: `${P}/bin/code-server`, args: ['--bind-addr', `${BIND}:8443`, '--disable-telemetry'], interpreter: 'none', ...L('code-server') });

module.exports = { apps };
