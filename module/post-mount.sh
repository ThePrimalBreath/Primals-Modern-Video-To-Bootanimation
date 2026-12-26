#!/system/bin/sh
# KernelSU and APatch only: right after modules are mounted, cover any file they missed.
sh "${0%/*}/bin/pmvb" boot mounted
