#!/system/bin/sh
# Action button. KernelSU and APatch show the GUI themselves; Magisk needs a WebUI app.
ID=primal-modern-bootanimation
if [ "$KSU" = "true" ] || [ "$APATCH" = "true" ] || [ -d /data/adb/ksu ] || [ -d /data/adb/ap ]; then
  echo "Open the GUI with the WebUI button on this module."
fi
open() { pm path "$1" >/dev/null 2>&1 || return 1; echo "Opening the GUI in $2"; am start -n "$1/$3" -e "$4" "$ID" >/dev/null 2>&1; }
open io.github.a13e300.ksuwebui KsuWebUI .WebUIActivity id && exit 0
open com.dergoogler.mmrl.wx "WebUI X" .ui.activity.webui.WebUIActivity MOD_ID && exit 0
open com.dergoogler.mmrl MMRL .ui.activity.webui.WebUIActivity MOD_ID && exit 0
[ -d /data/adb/ksu ] || [ -d /data/adb/ap ] || echo "No WebUI app found. Install KsuWebUI or WebUI X, then tap Action again."
exit 0
