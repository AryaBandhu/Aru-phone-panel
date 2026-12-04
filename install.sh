#!/data/data/com.termux/files/usr/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
#  Aru Phone Panel — one-command installer for Termux (Android)
#
#    curl -fsSL https://raw.githubusercontent.com/AryaBandhu/Aru-phone-panel/main/install.sh | bash
#
#  Safe to run again: it updates the panel and never deletes your sites or data.
#  Options (environment variables):
#    PANEL_MODE=tailscale|lan|local   where the panel can be opened from
#    PANEL_SSH=yes|no                 turn on SSH for your PC (asks if not set)
#    PANEL_REPO / PANEL_BRANCH        install from a fork or another branch
# ─────────────────────────────────────────────────────────────────────────────
set -u -o pipefail

REPO_URL="${PANEL_REPO:-https://github.com/AryaBandhu/Aru-phone-panel}"
BRANCH="${PANEL_BRANCH:-main}"
APP_DIR="$HOME/Aru-phone-panel"
DATA="$HOME/panel-data"
LOG="$HOME/aru-install.log"
TOTAL=9; N=0

G='\033[1;32m'; B='\033[1;36m'; Y='\033[1;33m'; R='\033[1;31m'; D='\033[2m'; W='\033[1m'; X='\033[0m'

# Terminal width: phones in portrait are usually 38–60 columns wide.
term_cols() {
  local c=""
  [ -r /dev/tty ] && c=$(stty size </dev/tty 2>/dev/null | awk '{print $2}')
  [ -n "$c" ] || c=$(tput cols 2>/dev/null)
  [ -n "$c" ] || c="${COLUMNS:-40}"
  case "$c" in ''|*[!0-9]*) c=40;; esac
  [ "$c" -lt 20 ] && c=40
  echo "$c"
}
COLS=$(term_cols)
WIDE=no; [ "$COLS" -ge 80 ] && WIDE=yes
LINE_W=$(( COLS - 4 )); [ "$LINE_W" -gt 52 ] && LINE_W=52
rule() { printf "  ${1:-$D}%s${X}\n" "$(printf '%*s' "$LINE_W" '' | sed 's/ /─/g')"; }
# Word-wrap text to the screen (counts characters, not bytes).
#   wrap "<first-line indent>" "<indent for the next lines>" "text"
wrap() {
  local LC_ALL=C.UTF-8   # count characters, not bytes
  local first="$1" ind="$2" max=$(( COLS - 1 )) line="" w cur used="${WRAP_USED:-0}"; shift 2
  local -a ws; read -ra ws <<<"$*"
  printf '%s' "$first"; cur=$(( ${#first} + used ))
  for w in "${ws[@]}"; do
    if [ -z "$line" ]; then line="$w"
    elif [ $(( cur + ${#line} + 1 + ${#w} )) -le "$max" ]; then line="$line $w"
    else printf '%s\n%s' "$line" "$ind"; cur=${#ind}; line="$w"; fi
  done
  printf '%s\n' "$line"
}

banner() {
  printf "${B}"
  if [ "$WIDE" = yes ]; then
  cat <<'ART'

     _                ____  _                        ____                  _
    / \   _ __ _   _ |  _ \| |__   ___  _ __   ___  |  _ \ __ _ _ __   ___| |
   / _ \ | '__| | | || |_) | '_ \ / _ \| '_ \ / _ \ | |_) / _` | '_ \ / _ \ |
  / ___ \| |  | |_| ||  __/| | | | (_) | | | |  __/ |  __/ (_| | | | |  __/ |
 /_/   \_\_|   \__,_||_|   |_| |_|\___/|_| |_|\___| |_|   \__,_|_| |_|\___|_|

ART
  else
  cat <<'ART'

      _    ____  _   _
     / \  |  _ \| | | |
    / _ \ | |_) | | | |
   / ___ \|  _ <| |_| |
  /_/   \_\_| \_\\___/

ART
  printf "${X}${W}  P H O N E   P A N E L${X}\n"
  fi
  printf "${X}${D}"; wrap "  " "  " "Host websites, databases and apps from your Android phone."; printf "${X}\n"
}
step() { N=$((N + 1)); printf "\n${W}"; wrap "" "      " "[$N/$TOTAL] $1"; printf "${X}"; }
ok()   { printf "  ${G}✓${X} "; WRAP_USED=4 wrap "" "    " "$1"; }
warn() { printf "  ${Y}!${X} "; WRAP_USED=4 wrap "" "    " "$1"; }
die()  { printf "\n  ${R}✗${X} "; WRAP_USED=4 wrap "" "    " "$1"; printf "${D}"; wrap "    " "    " "Details are in ~/aru-install.log"; printf "${X}"; wrap "    " "    " "Fix the problem and run the same command again — it continues where it stopped."; echo; exit 1; }

# run a command quietly with a spinner; output goes to the log
run() {
  local LC_ALL=C.UTF-8
  local msg="$1" shown="$1" room=$(( COLS - 6 )); shift
  # keep the spinner line on ONE screen line, or \r redraws pile up on phones
  [ "${#shown}" -gt "$room" ] && shown="${shown:0:$(( room - 1 ))}…"
  printf "  ${D}…${X} %s" "$shown"
  echo -e "\n### $msg\n\$ $*" >>"$LOG"
  ( "$@" ) >>"$LOG" 2>&1 &
  local pid=$! i=0 s='|/-\'
  while kill -0 "$pid" 2>/dev/null; do printf "\r  ${B}%s${X} %s" "${s:i++%4:1}" "$shown"; sleep 0.25; done
  if wait "$pid"; then printf "\r  ${G}✓${X} %s\n" "$shown"; return 0; fi
  printf "\r  ${R}✗${X} %s\n" "$shown"; return 1
}

# ask a question even when the script is piped from curl
ask() { # ask "question" default → prints answer
  local a=""
  if [ -r /dev/tty ]; then printf "  ${Y}?${X} %s " "$1" >/dev/tty; read -r a </dev/tty || a=""; fi
  echo "${a:-$2}"
}

pkg_install() { DEBIAN_FRONTEND=noninteractive apt-get install -y -q -o Dpkg::Options::=--force-confold "$@"; }
has() { command -v "$1" >/dev/null 2>&1; }

# ─────────────────────────────────────────────────────────────────────────────
banner
: >"$LOG"

step "Checking your phone"
[ -n "${PREFIX:-}" ] && [ -d "/data/data/com.termux" ] || die "This must run inside the Termux app on Android."
[ "$(id -u)" = "0" ] && die "Don't run this as root — open Termux normally."
ARCH=$(uname -m); ok "Termux on $ARCH, Android $(getprop ro.build.version.release 2>/dev/null || echo '?')"
# Free space in MB. Try several ways — some phones' df can't read the mount table
# or wraps long device names onto a second line.
free_mb() {
  local v
  v=$(stat -f -c '%a %S' "$HOME" 2>/dev/null | awk '$1 ~ /^[0-9]+$/ && $2 ~ /^[0-9]+$/ {printf "%d", $1 * $2 / 1048576}')
  [ -n "$v" ] || v=$(df -Pk "$HOME" 2>/dev/null | awk 'END{ if (NF >= 3 && $(NF-2) ~ /^[0-9]+$/) printf "%d", $(NF-2) / 1024 }')
  [ -n "$v" ] || v=$(/system/bin/df -k "$HOME" 2>/dev/null | awk 'END{ if (NF >= 3 && $(NF-2) ~ /^[0-9]+$/) printf "%d", $(NF-2) / 1024 }')
  echo "$v"
}
FREE_MB=$(free_mb)
if [ -z "$FREE_MB" ]; then
  warn "Couldn't read free storage — make sure about 1.5 GB is free (Settings → Storage)."
elif [ "$FREE_MB" -lt 1500 ]; then
  die "Not enough storage: ${FREE_MB} MB free, about 1.5 GB is needed. Free some space and run the command again."
else
  ok "${FREE_MB} MB free storage"
fi
RAM_MB=$(awk '/MemTotal/{print int($2/1024)}' /proc/meminfo 2>/dev/null || echo 0)
[ "$RAM_MB" -gt 0 ] && { [ "$RAM_MB" -lt 2000 ] && warn "Only ${RAM_MB} MB RAM — it works, but keep heavy apps off." || ok "${RAM_MB} MB RAM"; }
termux-wake-lock 2>/dev/null && ok "Keeping the phone awake during install"
if [ -f "$DATA/install.env" ]; then UPDATE=1; ok "Existing install found — updating it (your sites and data are kept)"; else UPDATE=0; fi

step "Updating Termux packages (first time takes a few minutes)"
run "Refreshing package lists" bash -c 'yes | pkg update -y' || run "Refreshing package lists (retry)" apt-get update -q || die "Could not reach the Termux package mirrors. Check your internet and run the command again."
run "Upgrading installed packages" bash -c 'DEBIAN_FRONTEND=noninteractive apt-get -y -q -o Dpkg::Options::=--force-confold upgrade' || warn "Some packages could not be upgraded — continuing"
has filebrowser || { run "Adding the Termux User Repository (for FileBrowser)" pkg_install tur-repo && run "Refreshing package lists" apt-get update -q; } || warn "TUR repository not added — File Manager app will be skipped"

step "Installing the web stack"
for p in nodejs git curl nginx php php-fpm mariadb ttyd zip unzip tar; do
  run "$p" pkg_install "$p" || die "Could not install $p."
done
for p in phpmyadmin php-gd cloudflared filebrowser termux-api openssh; do
  run "$p (optional)" pkg_install "$p" || warn "$p could not be installed — that feature will be unavailable"
done
if has pm2; then ok "pm2 already installed"; else run "pm2 (keeps everything running)" npm install -g pm2 --no-fund --no-audit || die "Could not install pm2."; fi

step "Getting Aru Phone Panel"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || echo '')"
if [ -n "$SCRIPT_DIR" ] && [ -f "$SCRIPT_DIR/panel/server.js" ] && [ "$SCRIPT_DIR" != "$APP_DIR" ] && [ ! -d "$APP_DIR" ]; then
  APP_DIR="$SCRIPT_DIR"; ok "Using the copy in $APP_DIR"
elif [ -d "$APP_DIR/.git" ]; then
  run "Downloading the newest version" git -C "$APP_DIR" pull --ff-only || warn "Could not update — keeping the current version"
else
  run "Downloading from GitHub" git clone --depth 1 -b "$BRANCH" "$REPO_URL" "$APP_DIR" || die "Could not download $REPO_URL"
fi
node --check "$APP_DIR/panel/server.js" >>"$LOG" 2>&1 || die "The downloaded panel looks broken."
ok "Panel code in $APP_DIR"

step "Choosing where you open the panel from"
mkdir -p "$DATA/logs" "$DATA/nginx-sites" "$HOME/sites" "$HOME/backups"; chmod 700 "$DATA"
IPS=$(node -e '
  const r={ts:"",lan:""};
  for (const l of Object.values(require("os").networkInterfaces())) for (const a of l||[]) {
    if (a.family!=="IPv4"||a.internal) continue;
    if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(a.address)) r.ts=r.ts||a.address; else r.lan=r.lan||a.address;
  }
  console.log(r.ts+" "+r.lan);' 2>/dev/null)
TS_IP=${IPS%% *}; LAN_IP=${IPS##* }
PREV_MODE=""; [ "$UPDATE" = 1 ] && PREV_MODE=$(grep -s '^PANEL_MODE=' "$DATA/install.env" | cut -d= -f2)
MODE="${PANEL_MODE:-}"
if [ -z "$MODE" ]; then
  echo
  printf "    ${W}1)${X} Tailscale  ${G}(recommended)${X} — open it from your own PC/phone anywhere. ${D}%s${X}\n" "${TS_IP:-Tailscale not connected}"
  printf "    ${W}2)${X} Wi-Fi      — anyone on the same Wi-Fi can reach the login page. ${D}%s${X}\n" "${LAN_IP:-no Wi-Fi}"
  printf "    ${W}3)${X} This phone only — safest; open it in the phone's browser.\n\n"
  DEF=1; [ -z "$TS_IP" ] && DEF=3; case "$PREV_MODE" in tailscale) DEF=1;; lan) DEF=2;; local) DEF=3;; esac
  case "$(ask "Choose 1, 2 or 3 [$DEF]:" "$DEF")" in 1) MODE=tailscale;; 2) MODE=lan;; *) MODE=local;; esac
fi
if [ "$MODE" = "tailscale" ] && [ -z "$TS_IP" ]; then
  warn "Tailscale isn't connected. Open the Tailscale app, sign in and switch it on, then press Enter."
  ask "Press Enter when Tailscale is on:" "" >/dev/null
  IPS=$(node -e 'for (const l of Object.values(require("os").networkInterfaces())) for (const a of l||[]) if (a.family==="IPv4"&&/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(a.address)) { console.log(a.address); process.exit(); }' 2>/dev/null)
  TS_IP="$IPS"; [ -z "$TS_IP" ] && { warn "Still no Tailscale address — using phone-only mode. Run the installer again later to switch."; MODE=local; }
fi
case "$MODE" in
  tailscale) BIND="$TS_IP"; LINK="$TS_IP";;
  lan) BIND="0.0.0.0"; LINK="${LAN_IP:-127.0.0.1}";;
  *) MODE=local; BIND="127.0.0.1"; LINK="127.0.0.1";;
esac
cat >"$DATA/install.env" <<EOF
# Aru Phone Panel settings — written by install.sh. Run the installer again to change them.
APP_DIR=$APP_DIR
PANEL_MODE=$MODE
PANEL_HOST=$BIND
PANEL_LINK_HOST=$LINK
PANEL_PORT=8000
PANEL_REPO=$REPO_URL
PANEL_BRANCH=$BRANCH
INSTALLED_AT=$(date -Iseconds)
EOF
chmod 600 "$DATA/install.env"
ok "Mode: $MODE → http://$LINK:8000"

step "Configuring nginx, PHP and MariaDB"
NGX="$PREFIX/etc/nginx/nginx.conf"
[ -f "$NGX.orig" ] || cp "$NGX" "$NGX.orig" 2>/dev/null
case "$MODE" in
  tailscale) EXTRA="listen $BIND:8082;";;
  lan) EXTRA="";;
  *) EXTRA="";;
esac
sed "s|__PMA_EXTRA_LISTEN__|$EXTRA|" "$APP_DIR/stack/nginx.conf.template" >"$NGX"
[ "$MODE" = lan ] && sed -i 's|listen 127.0.0.1:8082;|listen 8082;|' "$NGX"
nginx -t >>"$LOG" 2>&1 && ok "nginx configured" || die "nginx configuration test failed."
W_CONF="$PREFIX/etc/php-fpm.d/www.conf"
if [ -f "$W_CONF" ]; then
  sed -i -E 's/^(user|group) = nobody/;\1 = nobody/; s/^pm = .*/pm = ondemand/; s/^pm.max_children = .*/pm.max_children = 3/' "$W_CONF"
  grep -q '^pm.process_idle_timeout' "$W_CONF" || echo 'pm.process_idle_timeout = 30s' >>"$W_CONF"
  ok "PHP-FPM tuned for low memory"
fi
mkdir -p "$PREFIX/etc/my.cnf.d"
cat >"$PREFIX/etc/my.cnf.d/aru-phone-panel.cnf" <<'EOF'
[mysqld]
bind-address = 127.0.0.1
innodb_buffer_pool_size = 48M
performance_schema = OFF
max_connections = 30
key_buffer_size = 8M
EOF
ok "MariaDB tuned for low memory, local connections only"
PMA="$PREFIX/share/phpmyadmin/config.inc.php"
if [ -d "$PREFIX/share/phpmyadmin" ] && ! grep -qs 'aru-phone-panel' "$PMA"; then
  SECRET=$(head -c 32 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 32)
  [ -f "$PMA" ] && cp "$PMA" "$PMA.orig"
  mkdir -p "$DATA/pma-tmp"
  cat >"$PMA" <<EOF
<?php
/* aru-phone-panel */
\$cfg['blowfish_secret'] = '$SECRET';
\$i = 1;
\$cfg['Servers'][\$i]['auth_type'] = 'cookie';
\$cfg['Servers'][\$i]['host'] = 'localhost';
\$cfg['Servers'][\$i]['AllowNoPassword'] = false;
\$cfg['TempDir'] = '$DATA/pma-tmp';
EOF
  ok "phpMyAdmin configured"
fi
if [ ! -d "$PREFIX/var/lib/mysql/mysql" ]; then
  run "Creating the MariaDB data folder" mariadb-install-db --datadir="$PREFIX/var/lib/mysql" || run "Creating the MariaDB data folder (retry)" mysql_install_db || die "Could not initialise MariaDB."
fi

step "Starting everything"
APPS="nginx php-fpm mariadb filebrowser panel terminal ssh-logger code-server"
for a in $APPS; do pm2 delete "$a" >/dev/null 2>&1; done
run "Starting services with pm2" pm2 start "$APP_DIR/stack/ecosystem.config.js" || die "pm2 could not start the services."
pm2 stop terminal >/dev/null 2>&1
has filebrowser || pm2 delete filebrowser >/dev/null 2>&1
for i in $(seq 1 30); do mariadb-admin ping >/dev/null 2>&1 && break; sleep 1; done
mariadb-admin ping >/dev/null 2>&1 && ok "MariaDB is running" || warn "MariaDB did not answer yet — check: panel logs"

# secure MariaDB once: an 'admin' user for phpMyAdmin, a root password in ~/.my.cnf, no anonymous users
if [ ! -f "$HOME/.my.cnf" ] && mariadb-admin ping >/dev/null 2>&1; then
  DBPW=$(head -c 48 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 18)
  ROOTPW=$(head -c 48 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 24)
  if mariadb -u root -e "CREATE USER IF NOT EXISTS 'admin'@'localhost' IDENTIFIED BY '$DBPW'; GRANT ALL PRIVILEGES ON *.* TO 'admin'@'localhost' WITH GRANT OPTION; DROP USER IF EXISTS ''@'localhost'; DROP USER IF EXISTS 'root'@'127.0.0.1'; DROP USER IF EXISTS 'root'@'::1'; ALTER USER 'root'@'localhost' IDENTIFIED BY '$ROOTPW'; FLUSH PRIVILEGES;" >>"$LOG" 2>&1; then
    umask 077
    printf "[client]\nuser=root\npassword=%s\nsocket=%s\n" "$ROOTPW" "$PREFIX/var/run/mysqld.sock" >"$HOME/.my.cnf"
    printf "db_admin_user=admin\ndb_admin_password=%s\n" "$DBPW" >>"$DATA/credentials.txt"
    chmod 600 "$HOME/.my.cnf" "$DATA/credentials.txt"
    ok "Database secured (root locked, 'admin' user for phpMyAdmin)"
  else warn "Could not secure MariaDB automatically — see the log"; fi
fi

for i in $(seq 1 20); do grep -qs '^panel_password=' "$DATA/credentials.txt" && break; [ -f "$DATA/panel.json" ] && break; sleep 1; done
curl -fsS -o /dev/null "http://$LINK:8000/" && ok "Panel is answering on http://$LINK:8000" || warn "Panel did not answer yet — run: panel status"

step "Finishing touches"
cp "$APP_DIR/bin/panel" "$PREFIX/bin/panel" && chmod +x "$PREFIX/bin/panel" && ok "Installed the 'panel' command"
mkdir -p "$HOME/.termux/boot"
cat >"$HOME/.termux/boot/aru-phone-panel" <<EOF
#!/data/data/com.termux/files/usr/bin/sh
# Starts Aru Phone Panel when the phone boots (needs the Termux:Boot app, opened once).
termux-wake-lock
sshd 2>/dev/null
i=0; while [ \$i -lt 60 ]; do node -e "require('net').createServer().listen(0,'$BIND',function(){process.exit(0)}).on('error',function(){process.exit(1)})" 2>/dev/null && break; i=\$((i+1)); sleep 5; done
panel start >> $DATA/logs/boot.log 2>&1
EOF
chmod +x "$HOME/.termux/boot/aru-phone-panel"; ok "Auto-start script ready (works once Termux:Boot is installed and opened)"
pm2 save >/dev/null 2>&1 && ok "Saved the service list"

SSH_ON=no
if has sshd; then
  WANT="${PANEL_SSH:-}"
  [ -z "$WANT" ] && WANT=$(ask "Turn on SSH so you can use this phone's terminal from your PC too? [y/N]:" "n")
  case "$WANT" in
    y|Y|yes|YES)
      echo "    Set a password for SSH (you type it twice; nothing shows while typing):"
      if [ -r /dev/tty ]; then passwd </dev/tty >/dev/tty 2>&1 || warn "Password not changed"; fi
      pgrep -f '(^|/)bin/sshd( |$)' >/dev/null || sshd; SSH_ON=yes; ok "SSH is on (port 8022)";;
    *) ok "SSH stays off (the panel has a web terminal anyway)";;
  esac
fi

step "Done!"
PANEL_PW=$(grep -s '^panel_password=' "$DATA/credentials.txt" | tail -1 | cut -d= -f2)
DB_PW=$(grep -s '^db_admin_password=' "$DATA/credentials.txt" | tail -1 | cut -d= -f2)
FB_PW=$(grep -ho "randomly generated password: .*" "$DATA"/logs/filebrowser.*.log 2>/dev/null | head -1 | sed 's/.*password: //')
# Phone-friendly summary: one item per line, so nothing wraps on a narrow screen.
item() { printf "  %-10s ${W}%s${X}\n" "$1" "$2"; }
head2() { printf "\n  ${W}%s${X}\n     ${B}%s${X}\n" "$1" "$2"; }
echo; rule "$G"
printf "  ${G}✓${X} ${W}Aru Phone Panel is ready${X} 🎉\n"
rule "$G"
head2 "Dashboard" "http://$LINK:8000"
if [ -n "$PANEL_PW" ]; then
  item "Username" "admin"; item "Password" "$PANEL_PW"
else
  printf "  Sign in with your existing panel account.\n"
fi
if [ -n "$DB_PW" ]; then head2 "phpMyAdmin" "http://$LINK:8082"; item "Username" "admin"; item "Password" "$DB_PW"; fi
if [ -n "$FB_PW" ]; then head2 "Files app" "http://$LINK:8080"; item "Username" "admin"; item "Password" "$FB_PW"; fi
[ "$SSH_ON" = yes ] && head2 "SSH from your PC" "ssh -p 8022 $(whoami)@$LINK"
echo; rule
printf "  ${D}Forgot these? Run${X} ${B}panel password${X}\n"
rule
printf "\n  ${Y}Next steps${X}\n"
wrap "  " "     " "1. Sign in and change the password (Settings → Account)."
wrap "  " "     " "2. Android Settings → Apps → Termux → Battery → Unrestricted, or Android will stop the panel."
[ "$MODE" = tailscale ] && wrap "  " "     " "3. On your PC: install Tailscale, sign in with the same account, then open the Dashboard link."
printf "\n  ${Y}Useful commands${X}\n"
printf "  ${B}%-15s${X}%s\n" "panel" "start all" "panel status" "what's running" "panel password" "show logins" "panel help" "all commands"
printf "\n${D}"; wrap "  " "  " "Made by Arya Bandhu · github.com/AryaBandhu/Aru-phone-panel"; printf "${X}\n"
command -v termux-open-url >/dev/null && [ "$MODE" = local ] && termux-open-url "http://$LINK:8000" 2>/dev/null
exit 0
