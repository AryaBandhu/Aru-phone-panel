#!/data/data/com.termux/files/usr/bin/bash
# Copies sshd login events from Android logcat into a permanent file.
mkdir -p ~/.sshlog
exec logcat -T 1 -v time -s sshd-session:I sshd:I >> ~/.sshlog/ssh.log 2>/dev/null
