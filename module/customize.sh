#!/system/bin/sh
# Install script, run by the Magisk, KernelSU and APatch installers.
SKIPUNZIP=0
ID=primal-modern-bootanimation
art() { while IFS= read -r _l; do ui_print "$_l"; done; }
ui_print " "
art <<'PRIMAL_ART'
           P R I M A L ' S
             M O D E R N
              VIDEO TO
            BOOTANIMATION
     ----------------------------

        .
        .  .
        ......         .   .
         ::..    .   .  . ..
         .::.   ..... .. :.   .....
    ... ..:. .  .::.....:. .   .... .
   ......:...    ::::..~....    :: .
    ....:....     ::.:~....:....:..
     ..----..     ~::~::....::.:..
     .|    |. .  ~::~~:~...---...
    .:|    |:...^~:^:~^~~./   /.
   . .\    \...^~:~^:~^^~^|   |.
...  ..|    |.^~~~~^~~^^^^|   |.
..   ::|    |^^~^^~~^~~^^/   /.:
. .. .:\    \  .-.  .-.  |   |:     .
.   ... |    |/   \/   \ |   |.    . .
   .... |    ||   ||   |/   /...    :
.:  ... \    \|   ||   ||   | .. :~:::
.. ..:~. |    |   ||   ||   |..  ~^:~~
::: :~ :|     |   || _.-'.  |..~~^^~ ~
 : :~...|     |  _.-'    )  | ~:~^^^~~
  :~  :.|    _.-'        )  |~^~^^^^^^
~~^    :|_.-'        _.-''  | ^~~^^^^^
~^     .|        _.-'       |^~^^^^^^^
^^      |    _.-'           |^^^^^^^^^
^^^    .\_.-'               /^^^^^^^^^
^  ^ . ^ \__|           |__/ ^^  ^ ^^^
   ^  ^ ^  :|           |. :  ^^^ ^^
   ^^^ ^^^^ '-----------'  ^^^^ ^ ^ ^
PRIMAL_ART
ui_print " "
[ "${API:-0}" -ge 28 ] || abort "! Android 9 or newer is needed"
FOUND=""
for a in $(getprop ro.product.cpu.abilist | tr ',' ' ') "$(getprop ro.product.cpu.abi)"; do
  [ -f "$MODPATH/arch/$a/ffmpeg" ] && { FOUND="$a"; break; }
done
[ -n "$FOUND" ] || abort "! This zip has no files for this phone's processor. Use the universal zip."
mv -f "$MODPATH/arch/$FOUND/ffmpeg" "$MODPATH/arch/$FOUND/pmz" "$MODPATH/bin/" || abort "! Could not copy the tools"
rm -rf "${MODPATH:?}/arch"
set_perm_recursive "$MODPATH" 0 0 0755 0644
for f in pmvb ffmpeg pmz; do set_perm "$MODPATH/bin/$f" 0 0 0755; done
for f in post-fs-data.sh post-mount.sh service.sh action.sh uninstall.sh; do set_perm "$MODPATH/$f" 0 0 0755; done
"$MODPATH/bin/ffmpeg" -version >/dev/null 2>&1 || abort "! The video converter does not run on this phone"
"$MODPATH/bin/pmz" list "$MODPATH/bin/check.zip" >/dev/null 2>&1 || abort "! The zip tool does not run on this phone"
sh "$MODPATH/bin/pmvb" init >/dev/null 2>&1

# An update replaces the module folder, so carry the mounted animation over.
OLD="/data/adb/modules/$ID"
if [ -f "/data/adb/$ID/active.zip" ]; then
  [ -d "$OLD/system" ] && cp -a "$OLD/system" "$MODPATH/system"
  [ -f "$OLD/system.prop" ] && cp "$OLD/system.prop" "$MODPATH/system.prop"
  ui_print "- Kept your boot animation: $(cat "/data/adb/$ID/active.name" 2>/dev/null)"
else
  ui_print "- Your boot animation has not been changed."
  ui_print "  Pick one in the GUI after the restart."
fi
if [ -d /data/adb/modules/video-to-bootanimation ] && [ ! -e /data/adb/modules/video-to-bootanimation/disable ]; then
  ui_print "! The original Video To Bootanimation module is on."
  ui_print "  Turn it off, or the two will fight over the file."
fi
ui_print " "
if [ "$KSU" = "true" ] || [ "$APATCH" = "true" ]; then ui_print "- Restart, then open the module's WebUI"
else ui_print "- Restart, then tap Action. Magisk needs a WebUI app"; ui_print "  such as KsuWebUI or WebUI X to show the GUI."; fi
