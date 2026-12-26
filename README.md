<div align="center">

<h1><img src="assets/header.png" alt="Primal's Modern Video To Bootanimation" width="820"></h1>

**Turn videos into boot animations on your phone, from a GUI, without flashing each one**

[![Release](https://img.shields.io/github/v/release/ThePrimalBreath/Primals-Modern-Video-To-Bootanimation?include_prereleases&style=flat-square&labelColor=1f092e&color=3f6e17)](https://github.com/ThePrimalBreath/Primals-Modern-Video-To-Bootanimation/releases)
[![Build](https://img.shields.io/github/actions/workflow/status/ThePrimalBreath/Primals-Modern-Video-To-Bootanimation/build.yml?style=flat-square&labelColor=1f092e)](https://github.com/ThePrimalBreath/Primals-Modern-Video-To-Bootanimation/actions/workflows/build.yml)
[![License](https://img.shields.io/badge/license-GPL--3.0-3f6e17?style=flat-square&labelColor=1f092e)](LICENSE)

</div>

Inspired by [video-to-bootanimation](https://github.com/Magisk-Modules-Alt-Repo/video-to-bootanimation) by [rhythmcache](https://github.com/rhythmcache), and it uses that project's FFmpeg builds. The GUI, library, previews, looping, Browse and the ways an animation is applied are new, and nothing is set until you choose it.

> [!CAUTION]
> This is a beta. It passes its tests on a simulated phone, but has not been through many real restarts yet. Know how to turn modules off from your root manager's safe mode or recovery before you install it.

<table align="center">
  <tr>
    <td align="center"><img src="docs/screenshots/in-use.png" alt="Library with the animation that plays at the next boot" width="250"><br><sub>Library</sub></td>
    <td align="center"><img src="docs/screenshots/create.png" alt="Making an animation from a video, with a live preview" width="250"><br><sub>New animation</sub></td>
    <td align="center"><img src="docs/screenshots/browse-roms.png" alt="Browsing online animations by thumbnail" width="250"><br><sub>Browse</sub></td>
  </tr>
</table>

## Features

- **Make:** trim, crop, fit, stretch, rotate and flip any video, and set its size and frame rate. A live preview shows the result.
- **Playback:** play once, play several times, or loop a section you pick until Android is ready, with an optional ending.
- **Library:** every animation and used video is saved in `/sdcard/Primal Bootanimations`. Preview, rename, favourite, search and sort them.
- **No flashing:** pick an animation, restart, done. Random can pick a new one after each boot.
- **Browse:** more than 300 animations from the 3C Toolbox list and tntapple219's ROM collection, plus GitHub repositories and web pages you add. Tapping one downloads just that one, and closing it deletes the download.
- **Safety:** nothing is set at install. A bootloop guard goes back to stock after unfinished starts, stock files are never changed, and heavy animations get a warning.
- **Export and backup:** save as `bootanimation.zip`, video or flashable module, and back up the whole library.
- **Offline:** only the Browse tab uses the internet, and only while you use it.

## Install

1. Download a zip from [Releases](https://github.com/ThePrimalBreath/Primals-Modern-Video-To-Bootanimation/releases): `arm64` for most phones, `universal` if you are not sure.
2. Turn off other boot animation modules, including the original Video To Bootanimation.
3. Flash it in your root manager and restart.
4. Open the GUI:
   - **KernelSU, KernelSU Next, APatch:** tap the module's WebUI button.
   - **Magisk:** install a WebUI app such as KsuWebUI or WebUI X, then tap the module's Action button.

## Use

1. Tap **+**, then **Make one from a video**.
2. Pick a video, set it up and tap **Make animation**. You can leave the page while it works.
3. Tap the finished animation, watch the preview and tap **Use this**.
4. Restart.

**Go back to stock** on the first screen undoes it at any time.

## How it is applied

| Way | How it works |
|---|---|
| Root manager | The file is mounted over the stock one with the module's other files |
| Bind mount | The module mounts the file itself. Used when the root manager does not |
| Theme folder | HyperOS looks in its theme folder first, so the file goes there. No mounting needed |

**Automatic** uses the root manager and the theme folder, checks after each start whether it worked, and moves to a bind mount if not. If your phone keeps its animation somewhere unusual, pick it under **Settings > Stock animation file**.

## Limitations

- Android 9 or newer. Samsung's own system uses a different format (QMG), so it will not work there.
- AV1 videos cannot be read. MP4 with H.264 or HEVC works.
- Boot sound depends on the phone, and many do not play it.
- On kernels with SUSFS, mount hiding can keep the boot animation service from seeing a mounted file. On HyperOS the theme folder gets around this.
- Animations with trimmed frames cannot be resized or exported as video.

Tested on: a simulated phone only so far. If you try it, please report your phone, Android version and root manager, with the report from **Settings > Compatibility check**.

## Build it yourself

```sh
pip install ziglang
sh tools/build.sh      # makes the zips in dist/
sh tests/run.sh        # engine and GUI tests, Linux x86_64
```

Changes are listed in the [CHANGELOG](CHANGELOG.md).

## Credits

- [rhythmcache](https://github.com/rhythmcache) for the original module and its FFmpeg builds.
- [QIMU](https://github.com/hinzdc/qimu), whose documentation explains the HyperOS theme folder.
- [3C](https://3c71.com) and [tntapple219](https://github.com/tntapple219/Android-Boot-Animation-Collection) for collecting animations, and everyone who made them.

## License

[GPL-3.0](LICENSE), the same as the original. See [NOTICE.md](NOTICE.md) for what is included.

<div align="center">
<br>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/divider-dark.png">
  <img src="assets/divider-light.png" alt="" width="420">
</picture>
<br>
<a href="https://github.com/ThePrimalBreath">More from Primal Breath</a>
</div>
