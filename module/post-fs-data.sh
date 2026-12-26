#!/system/bin/sh
# Early boot: bootloop guard, and bind mounts when the root manager cannot mount the file.
sh "${0%/*}/bin/pmvb" boot early
