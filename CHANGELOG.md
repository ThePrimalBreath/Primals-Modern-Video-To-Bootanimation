# Changelog

## v1.0.0-beta1

First beta. The idea and the FFmpeg builds come from video-to-bootanimation V8 by rhythmcache. It has been tested on a simulated phone and in a browser, but not yet through a real restart.

### Added

- A GUI for everything: make, preview, use, rename, favourite, search, sort, export and delete animations.
- Your own folder, `/sdcard/Primal Bootanimations`, for used videos, animations, backups and exports.
- Switching animations without flashing.
- Trim, crop, fit, stretch, rotate, flip, picture size and frame rate.
- Play once, play several times, or loop a section you pick until Android is ready, with an optional ending.
- Browse with previews: the 3C Toolbox list, tntapple219's ROM collection and sources you add.
- Three ways to apply an animation: root manager mount, bind mount and the HyperOS theme folder. Automatic picks what works.
- Bootloop guard, backups, copies of the stock files, a stock file picker, random animation, a compatibility check and a log.
- Export as `bootanimation.zip`, video or flashable module.

### Different from video-to-bootanimation

- Installing no longer sets an animation. You pick it in the GUI.
- The frame rate setting now changes how many pictures are made. Before, it only changed the playback speed.
- Everything the module needs is in the zip, so installing works offline.

### Not carried over

- `cfg.txt` and `bootvideo.mp4`, and the search for them.
- The `vid2boot` and `boot2vid` commands. The GUI does both jobs.
