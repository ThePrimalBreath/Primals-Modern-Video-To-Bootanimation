#!/bin/bash
# Runs the real engine against a make-believe phone in a temporary folder. Linux x86_64, needs mksh.
cd "$(dirname "$0")/.." || exit 1
T="$(mktemp -d)"; export PMVB_ROOT="$T/phone"; P="$PMVB_ROOT"; ID=primal-modern-bootanimation; M="$P/data/adb/modules/$ID"; D="$P/data/adb/$ID"
[ -n "$KEEP" ] || trap '[ -n "$T" ] && rm -r -- "${T:?}"' EXIT
pass=0; bad=0
t() { if eval "$2"; then pass=$((pass + 1)); else bad=$((bad + 1)); echo "FAIL: $1"; fi; }
mkdir -p "$T/bin" "$M" "$P/product/media" "$P/system/media" "$P/system/bin" "$P/data/adb/ksu" "$P/storage/emulated/0/Android" "$P/storage/emulated/0/Movies"
# stand-ins for phone commands
printf '#!/bin/sh\ncase "$1" in sys.boot_completed) echo "${BOOTED:-1}";; ro.product.model) echo Test;; esac\n' > "$T/bin/getprop"
printf '#!/bin/sh\necho "Physical size: 360x800"\n' > "$T/bin/wm"; printf '#!/bin/sh\nexit 0\n' > "$T/bin/chcon"; cp "$T/bin/chcon" "$T/bin/chown"
printf '#!/bin/sh\necho "$*" >> "%s/binds"\n[ -z "$NOBIND" ] && cp "$3" "$4"\n' "$T" > "$T/bin/mount"
printf '#!/bin/sh\nexec mksh "$@"\n' > "$T/bin/sh"; chmod +x "$T/bin"/*; PATH="$T/bin:$PATH"
cp -r module/. "$M/"; cp bins/ffmpeg-x86_64 "$M/bin/ffmpeg"; cp build/pmz-x86_64 "$M/bin/pmz"; chmod +x "$M/bin"/*
E_() { mksh "$M/bin/pmvb" "$@"; }
S="$P/storage/emulated/0"; U="$S/Primal Bootanimations"; L="$U/Animations"; FF="$M/bin/ffmpeg"; Z="$M/bin/pmz"
wait_job() { for _ in $(seq 240); do s="$(E_ job | tail -n 1)"; case "$s" in running*) sleep 0.3 ;; *) break ;; esac; done; echo "$s"; }
mkdir -p "$T/st/part0"; "$FF" -v error -f lavfi -i testsrc=s=100x200:r=5:d=1 "$T/st/part0/%03d.png"; printf '100 200 5\np 0 0 part0\n' > "$T/st/desc.txt"
"$Z" pack "$T/st" "$P/product/media/bootanimation.zip"; cp "$P/product/media/bootanimation.zip" "$P/system/media/bootanimation.zip"; cp "$P/product/media/bootanimation.zip" "$T/stock.zip"
V="$S/Movies/it's a \"test\" \$(x) é.mp4"
"$FF" -v error -f lavfi -i testsrc2=s=320x240:r=30:d=4 -f lavfi -i sine=d=4 -c:v libx264 -c:a aac -pix_fmt yuv420p "$V"

t "status" 'E_ status | grep -q "^screen.360x800"'
t "installing sets nothing" '[ ! -e "$M/system" ] && [ ! -e "$D/active.zip" ]'
t "folders made" '[ -d "$L" ] && [ -d "$U/Backups" ]'
t "stock backed up" 'E_ init >/dev/null; cmp -s "$T/stock.zip" "$U/Backups/stock_product_media_bootanimation.zip"'
t "probe" 'E_ probe "$V" | grep -q "^4.0[0-9]*.320.240.30.1$"'
t "videos lists it" 'E_ videos | grep -qF "é.mp4"'
t "strip" 'n="$(E_ strip "$V" | tail -n 1)"; [ -s "$M/webroot/cache/$n" ]'
t "outside storage refused" 'E_ probe /etc/passwd | grep -q "^ERR"; E_ probe "$S/../../../etc/x" | grep -q "^ERR"; E_ ls /data | grep -q "^ERR"'
# build: once
E_ build "src=$V" "name=One / two" w=360 h=800 fps=30 fit=fill >/dev/null; r="$(wait_job)"
t "build once" '[ "$r" = "done|100|One  two" ]'
A="$L/One  two.zip"
t "frames follow the frame rate" '[ "$("$Z" list "$A" | grep -c "part0/.*jpg")" = 120 ]'
t "desc once then hold" '[ "$("$Z" cat "$A" desc.txt | tr "\n" "|")" = "360 800 30|p 1 0 part0|p 0 0 hold|" ]'
t "stored, desc first" '[ "$("$Z" list "$A" | cut -f1 | sort -u)" = 0 ] && [ "$("$Z" list "$A" | head -n 1 | cut -f3)" = desc.txt ]'
t "python agrees it is a good zip" 'python3 -I -c "import zipfile,sys;sys.exit(zipfile.ZipFile(sys.argv[1]).testzip() is not None)" "$A"'
t "frame size" '"$Z" cat "$A" part0/00005.jpg > "$T/f.jpg"; "$FF" -i "$T/f.jpg" 2>&1 | grep -q 360x800'
t "used video kept" 'ls "$U/Videos" | grep -qF "é.mp4"'
t "still nothing set" '[ ! -e "$D/active.zip" ]'
E_ build "src=$V" name=Half w=360 h=800 fps=12 start=1 end=3 mode=times times=3 rot=90 flip=h fit=fit audio=1 >/dev/null; r="$(wait_job)"
t "trim, fps, times" '[ "$r" = "done|100|Half" ] && [ "$("$Z" list "$L/Half.zip" | grep -c "part0/.*jpg")" = 24 ] && [ "$("$Z" cat "$L/Half.zip" desc.txt | grep -c "p 1 0 part0")" = 3 ]'
t "sound" '"$Z" list "$L/Half.zip" | grep -q part0/audio.wav'
E_ build "src=$V" name=Loop w=360 h=800 fps=10 mode=loop ls=1 le=3 outro=1 >/dev/null; r="$(wait_job)"
t "loop section" '[ "$("$Z" cat "$L/Loop.zip" desc.txt | tr "\n" "|")" = "360 800 10|p 1 0 part0|p 0 0 part1|c 1 0 part2|" ] && [ "$("$Z" list "$L/Loop.zip" | grep -c "part1/")" = 20 ]'
E_ build "src=$V" name=Big w=1440 h=3200 fps=30 mode=loop ls=0 le=4 >/dev/null; r="$(wait_job)"
t "big loop uses little memory" '[ "$("$Z" cat "$L/Big.zip" desc.txt | grep -c "p 1 0 part1")" -ge 40 ] && ! "$Z" cat "$L/Big.zip" desc.txt | grep -q "p 0 0 part1"'
E_ build "src=$V" name=Small w=180 h=400 dw=360 dh=800 fps=10 >/dev/null; r="$(wait_job)"
t "small pictures, full screen" '"$Z" cat "$L/Small.zip" part0/00001.jpg > "$T/f.jpg"; "$FF" -i "$T/f.jpg" 2>&1 | grep -q 180x400 && "$Z" cat "$L/Small.zip" desc.txt | grep -q "^360 800 10"'
E_ delete Small >/dev/null; E_ build "src=$V" name=Stop w=2160 h=4096 fps=60 >/dev/null; sleep 1; t "second build refused" 'E_ build "src=$V" w=360 h=800 | grep -q "still running"'; E_ cancel >/dev/null; r="$(wait_job)"
t "cancel" 'case "$r" in cancelled*) [ ! -e "$L/Stop.zip" ] && [ ! -e "$D/job/work" ] ;; *) false ;; esac'
for x in "w=0 h=800" "w=360 h=800 fps=0" "w=360 h=800 times=99" "w=360 h=800 rot=45" "w=360 h=800 start=3 end=2" "w=1;id h=2" "w=360 h=800 mode=loop ls=3 le=2" "w=360 h=800 zz=1"; do t "bad options refused: $x" 'E_ build "src=$V" $x | grep -q "^ERR"'; done
echo junk > "$S/Movies/bad.mp4"; t "junk video refused" 'E_ probe "$S/Movies/bad.mp4" | grep -q "^ERR"'
# library
t "list" '[ "$(E_ list | sed 1d | wc -l)" = 4 ] && E_ list | grep -q "^Half.*360.800.12.0.0.[0-9a-f]*$"'
t "apply" '[ "$(E_ apply Loop)" = OK ] && cmp -s "$D/active.zip" "$L/Loop.zip" && cmp -s "$M/system/product/media/bootanimation.zip" "$L/Loop.zip" && cmp -s "$M/system/media/bootanimation.zip" "$L/Loop.zip"'
t "cannot delete the one in use" 'E_ delete Loop | grep -q "^ERR" && [ -f "$L/Loop.zip" ]'
t "sound property only with sound" '[ ! -e "$M/system.prop" ]; E_ apply Half >/dev/null; grep -q play_sound "$M/system.prop"; E_ set sound off >/dev/null; [ ! -e "$M/system.prop" ]'
t "rename in use" 'E_ fav Half 1 >/dev/null; E_ rename Half "New \$name '"'"'x" >/dev/null; E_ list | grep -qF "New \$name '"'"'x" && E_ list | grep -F "New" | grep -q "1.1.[0-9a-f]*$"'
t "path tricks refused" 'E_ delete "../x" | grep -q "^ERR"; E_ apply "../../x" | grep -q "^ERR"; E_ rename Loop "../../evil" >/dev/null; E_ rename evil Loop >/dev/null; [ ! -e "$U/evil.zip" ] && [ ! -e "$S/evil.zip" ]'
# importing
python3 -I - "$T" "$S" <<'PY'
import zipfile,sys,glob
t,s=sys.argv[1:]; f=sorted(glob.glob(t+'/st/part0/*.png'))
def z(n,desc,comp=8,extra=()):
    w=zipfile.ZipFile(s+'/Movies/'+n,'w',comp)
    if desc is not None: w.writestr('desc.txt',desc)
    for x in f: w.write(x,'part0/'+x.split('/')[-1])
    for a,b in extra: w.writestr(a,b)
z('packed.zip',b'\xef\xbb\xbf100 200 5\r\np 1 0 part0\r\n\r\n'); z('nodesc.zip',None); z('badpart.zip','100 200 5\np 1 0 part9\n'); z('evil.zip','100 200 5\np 1 0 part0\n',8,[('../../../../evil','x')]); z('miui.zip','g 100 200 0 0 5\np 0 0 part0\n',0)
PY
t "import fixes compression and desc" 'E_ import "$S/Movies/packed.zip" >/dev/null; [ "$("$Z" list "$L/packed.zip" | cut -f1 | sort -u)" = 0 ] && [ "$("$Z" cat "$L/packed.zip" desc.txt | head -c 3)" = 100 ]'
for x in nodesc badpart evil; do t "import refuses $x" 'E_ import "$S/Movies/$x.zip" | grep -q "^ERR" && [ ! -e "$L/$x.zip" ]'; done
t "Xiaomi format" 'E_ import "$S/Movies/miui.zip" >/dev/null; E_ list | grep -q "^miui.*100.200.5"'
t "preview and clear" 'd="$(E_ preview Loop | sed -n "s/^dir.//p")"; [ -f "$M/webroot/cache/$d/part1/00003.jpg" ]; E_ preview-clear >/dev/null; [ ! -e "$M/webroot/cache/$d" ]'
t "fit to screen" 'E_ fit packed 360 800 >/dev/null; [ "$("$Z" cat "$L/packed (fitted).zip" desc.txt | head -n 1)" = "360 720 5" ]'
# export
t "export zip" 'E_ export zip Loop >/dev/null; cmp -s "$U/Exports/Loop.zip" "$L/Loop.zip" || ls "$U/Exports"'
E_ export video packed >/dev/null; r="$(wait_job)"; t "export video" '"$FF" -i "$U/Exports/packed.mp4" 2>&1 | grep -q "Video: h264"'
t "export module" 'E_ export module packed >/dev/null; "$Z" cat "$U/Exports/packed (module).zip" module.prop | grep -q "^id=bootanimation-packed"'
# boots
rm -f "$T/binds"; E_ apply packed >/dev/null; E_ boot early
t "auto: no early bind" '[ ! -e "$T/binds" ]'
E_ boot mounted; t "KernelSU without mounting: bound in the same boot" 'cmp -s "$P/product/media/bootanimation.zip" "$D/active.zip"'
E_ boot late; t "late: mounted ok, counter reset" '[ "$(cat "$D/state/mounted")" = ok ] && [ "$(cat "$D/state/boots")" = 0 ]'
cp "$T/stock.zip" "$P/product/media/bootanimation.zip"; E_ boot late; t "Magisk without mounting: bind next boot" '[ -f "$D/state/bind_needed" ] && [ ! -e "$M/system" ]'
E_ boot early; t "early bind" 'cmp -s "$P/product/media/bootanimation.zip" "$D/active.zip"'
E_ boot early; E_ boot early; t "guard waits" '[ -f "$D/active.zip" ]'; E_ boot early
t "guard restores stock" '[ ! -e "$D/active.zip" ] && [ ! -e "$M/system" ] && E_ status | grep -q "^tripped.packed"'
E_ boot late; E_ set random all >/dev/null; E_ boot late; t "random picks one" '[ -s "$D/active.name" ] && [ -f "$L/$(cat "$D/active.name").zip" ]'
a="$(cat "$D/active.name")"; E_ boot late; t "random picks a different one" '[ "$(cat "$D/active.name")" != "$a" ]'
E_ stock >/dev/null; t "stock" '[ ! -e "$M/system" ] && [ ! -e "$D/active.zip" ] && E_ status | grep -q "^set_random.off"'
# HyperOS theme folder
mkdir -p "$P/data/system/theme/boots"; echo old > "$P/data/system/theme/boots/bootanimation.zip"; echo "x/data/system/theme/boots/y" > "$P/system/bin/bootanimation"; G="$P/data/adb/post-fs-data.d/$ID-guard.sh"
E_ apply packed >/dev/null; t "theme used" 'cmp -s "$P/data/system/theme/boots/bootanimation.zip" "$D/active.zip" && [ -x "$G" ]'
mksh "$G"; t "guard idle while on" 'cmp -s "$P/data/system/theme/boots/bootanimation.zip" "$D/active.zip"'
touch "$M/disable"; mksh "$G"; t "module off: theme restored" '[ "$(cat "$P/data/system/theme/boots/bootanimation.zip")" = old ]'
rm -f "$M/disable"; E_ boot early; t "module back on: theme used again" 'cmp -s "$P/data/system/theme/boots/bootanimation.zip" "$D/active.zip"'
E_ stock >/dev/null; t "stock: theme restored" '[ "$(cat "$P/data/system/theme/boots/bootanimation.zip")" = old ] && [ ! -e "$G" ]'
# targets, backups, sources
mkdir -p "$P/my_product/media/x"; cp "$T/stock.zip" "$P/my_product/media/x/bootanimation.zip"
t "locate" 'E_ locate | grep -q "^/my_product/media/x/bootanimation.zip.found"'
t "add by hand" '[ "$(E_ target-add /my_product/media/x/bootanimation.zip)" = OK ] && E_ target-add /data/x.zip | grep -q "^ERR" && E_ target-add "/system/../data/boot.zip" | grep -q "^ERR"'
E_ source-add https://example.com/list/ >/dev/null; t "sources" 'E_ status | grep -q "^source.https://example.com" && E_ source-add "file:///etc/passwd" | grep -q "^ERR" && E_ source-add "https://a b" | grep -q "^ERR"'
b="$(E_ backup | tail -n 1)"; n="$(ls "$L" | wc -l)"; E_ delete packed >/dev/null; E_ delete miui >/dev/null
t "backup and restore" '[ -s "$b" ] && [ "$(E_ restore "${b##*/}" | tail -n 1)" = 2 ] && [ "$(ls "$L" | wc -l)" = "$n" ]'
t "bad backup refused" 'echo x > "$U/Backups/backup-x.tar"; E_ restore backup-x.tar | grep -q "^ERR"; E_ restore ../x | grep -q "^ERR"'
t "doctor" 'E_ doctor | grep -q "^ok.Video converter.Works"'
# ---- bugs found by the independent review, each with its own check
full() { "$FF" -v error -y -f lavfi -i "color=$1:s=100x200:r=5:d=1" "$T/c%03d.png"; mkdir -p "$T/$1/part0"; mv "$T"/c*.png "$T/$1/part0/"; printf '100 200 5\np 0 0 part0\n' > "$T/$1/desc.txt"; "$Z" pack "$T/$1" "$L/$1.zip"; }
E_ init >/dev/null; full red; full green; TH="$P/data/system/theme/boots/bootanimation.zip"
E_ stock >/dev/null; mv "$P/system/bin/bootanimation" "$T/theme-lib"
E_ apply red >/dev/null; cp -r "$M/system" "$T/oldsys"; E_ stock >/dev/null; cp -r "$T/oldsys" "$M/system"; E_ boot early
t "stock survives a module update" '[ ! -e "$M/system" ]'
E_ apply red >/dev/null; E_ apply green >/dev/null; mv "$M/system" "$T/newsys"; cp -r "$T/oldsys" "$M/system"; E_ boot early
t "a change survives a module update" 'cmp -s "$M/system/product/media/bootanimation.zip" "$L/green.zip"'
mv "$D/active.zip" "$T/gone.zip"; E_ boot early; t "stock finished after being killed half way" '[ ! -e "$M/system" ]'
mv "$T/theme-lib" "$P/system/bin/bootanimation"; E_ stock >/dev/null; echo orig > "$TH"; E_ apply red >/dev/null
echo orig > "$TH"; E_ stock >/dev/null; t "half finished theme restore keeps the original" '[ "$(cat "$TH")" = orig ]'
E_ apply red >/dev/null; echo newer > "$TH"; E_ boot late; t "a newer theme animation is saved" 'cmp -s "$TH" "$D/active.zip" && [ "$(cat "$D/state/theme_before.zip")" = newer ]'
t "theme counts as in place" '[ "$(cat "$D/state/mounted")" = ok ]'
E_ stock >/dev/null; t "and comes back with stock" '[ "$(cat "$TH")" = newer ]'
echo SECRET > "$P/data/secret"; python3 -I - "$U/Backups/backup-evil.tar" "$P/data/secret" <<'PY'
import tarfile,io,sys
w=tarfile.open(sys.argv[1],'w'); i=tarfile.TarInfo('./settings.conf'); i.size=0; w.addfile(i)
i=tarfile.TarInfo('./animations/leak.zip'); i.type=tarfile.LNKTYPE; i.linkname=sys.argv[2]; w.addfile(i); w.close()
PY
t "backup with a hard link refused" 'E_ restore backup-evil.tar | grep -q "^ERR" && [ ! -e "$L/leak.zip" ]'
printf 'red\nblue\ngreen\n' > "$D/favs"; ln -s /dev/full "$D/favs.tmp"; E_ fav red 0 > "$T/o"; t "full storage keeps favourites" 'grep -q "^ERR" "$T/o" && [ "$(wc -l < "$D/favs")" = 3 ]'
mv "$P/system/bin/bootanimation" "$T/theme-lib"; miss=0; for i in $(seq 12); do E_ apply red >/dev/null & E_ apply green >/dev/null & wait; cmp -s "$D/active.zip" "$L/$(cat "$D/active.name").zip" || miss=1; done; t "two changes at once stay consistent" '[ "$miss" = 0 ] && [ ! -e "$D/lock" ]'
mkdir -p "$D/lock"; echo 999999 > "$D/lock/pid"; t "a dead lock is taken over" '[ "$(E_ apply red)" = OK ]'
E_ export module red >/dev/null; t "exported module has the installer" '"$Z" list "$U/Exports/red (module).zip" | grep -q update-binary && "$Z" cat "$U/Exports/red (module).zip" META-INF/com/google/android/updater-script | grep -q "#MAGISK"'
printf '100 200 5\nf 1 0 part0 10\n' > "$T/red/desc.txt"; "$Z" pack "$T/red" "$L/fade.zip"; t "fade parts work" '[ "$(E_ apply fade)" = OK ]'
t "links with an apostrophe" '[ "$(E_ source-add "https://example.com/it'"'"'s/")" = OK ]'
cp "$L/green.zip" "$S/Movies/-n.zip"; t "name starting with a dash" 'E_ import "$S/Movies/-n.zip" | tail -n 1 | grep -qx -- "-n" && [ -f "$L/-n.zip" ]'
t "no scratch left behind" '[ -z "$(ls "$D/tmp")" ]'
E_ uninstall; t "uninstall keeps your files" '[ ! -e "$D" ] && [ -f "$L/packed.zip" ] && cmp -s "$T/stock.zip" "$U/Backups/stock_system_media_bootanimation.zip"'
echo "passed $pass, failed $bad"; [ "$bad" = 0 ]
