#!/system/bin/sh
# After boot: reset the bootloop guard, check the mount, pick the next random animation.
sh "${0%/*}/bin/pmvb" boot late &
