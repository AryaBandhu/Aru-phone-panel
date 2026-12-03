#!/data/data/com.termux/files/usr/bin/bash
# Aru Phone Panel — uninstaller. Asks before deleting anything you made.
set -u
DATA="$HOME/panel-data"
[ -f "$DATA/install.env" ] && . "$DATA/install.env"
APP=${APP_DIR:-$HOME/Aru-phone-panel}
Y='\033[1;33m'; G='\033[1;32m'; R='\033[1;31m'; X='\033[0m'
ask() { local a=""; [ -r /dev/tty ] && { printf "${Y}?${X} %s " "$1" >/dev/tty; read -r a </dev/tty; }; echo "${a:-$2}"; }

echo -e "\n${R}Uninstall Aru Phone Panel${X}\n"
[ "$(ask 'Stop and remove the panel services? [y/N]:' n)" = y ] || { echo "Nothing changed."; exit 0; }

for a in panel nginx php-fpm mariadb filebrowser terminal ssh-logger code-server cf-tunnel; do pm2 delete "$a" >/dev/null 2>&1; done
pm2 jlist 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{JSON.parse(s.slice(s.indexOf("["))).map(a=>a.name).filter(n=>/^(site-|tunnel-)/.test(n)).forEach(n=>console.log(n))}catch{}})' | while read -r n; do pm2 delete "$n" >/dev/null 2>&1; done
pm2 save --force >/dev/null 2>&1
rm -f "$PREFIX/bin/panel" "$HOME/.termux/boot/aru-phone-panel"
[ -f "$PREFIX/etc/nginx/nginx.conf.orig" ] && cp "$PREFIX/etc/nginx/nginx.conf.orig" "$PREFIX/etc/nginx/nginx.conf"
rm -f "$PREFIX/etc/my.cnf.d/aru-phone-panel.cnf"
echo -e "${G}✓${X} Services stopped and removed"

if [ "$(ask 'Also DELETE your websites, backups and panel data (~/sites, ~/backups, ~/panel-data)? This cannot be undone. [y/N]:' n)" = y ]; then
  rm -rf "$HOME/sites" "$HOME/backups" "$DATA" "$HOME/.filebrowser"
  echo -e "${G}✓${X} Data deleted"
else
  echo "  Kept ~/sites, ~/backups and ~/panel-data."
fi
if [ "$(ask 'Also DELETE all MariaDB databases? This cannot be undone. [y/N]:' n)" = y ]; then
  rm -rf "$PREFIX/var/lib/mysql" "$HOME/.my.cnf"; echo -e "${G}✓${X} Databases deleted"
fi
if [ "$(ask "Remove the panel code folder ($APP)? [y/N]:" n)" = y ]; then rm -rf "$APP"; echo -e "${G}✓${X} Code removed"; fi

echo -e "\nDone. Packages (nginx, php, mariadb, nodejs …) are still installed. Remove them with:"
echo "  pkg uninstall nginx php php-fpm mariadb phpmyadmin filebrowser ttyd cloudflared"
echo "  npm uninstall -g pm2"
