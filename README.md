# Midnight Drive

A synthwave screensaver for Omarchy. Follow a neon bridge across dark water toward a city framed by mountain ridges and a striped sunset. Watch for the occasional meteor above the peaks.

![Midnight Drive showing a glowing sun over the waterfront and a neon highway](preview.png)

The scene uses colors from your active Omarchy theme, so your sunset may look different from the preview. The city windows twinkle independently, and the lights along the waterfront break into reflections as the water moves.

## Install

Use a version of Omarchy with custom screensaver support and GPU acceleration. You can check for the screensaver commands with `omarchy screensaver --help`.

```sh
omarchy screensaver install https://github.com/DeV-433/omarchy-midnight-drive-screensaver.git
```

Omarchy downloads the files, selects Midnight Drive, and opens it on your displays. Press any key or move the pointer to dismiss it. You can also select it from **Appearance → Screensaver**.

## Preview and update

To show Midnight Drive again, run

```sh
omarchy screensaver set midnight-drive
```

To update, repeat the install command. Omarchy checks for local changes before replacing the installed copy. Keep a separate copy of any edits you want to preserve.

## Remove

Back up any customizations first. This command deletes the installed folder at `~/.config/omarchy/screensavers/midnight-drive/`. If Midnight Drive is still selected, Omarchy falls back to Terminal Effects.

```sh
omarchy screensaver remove midnight-drive
```

## How it works

`Screensaver.qml` supplies the theme palette, display proportions, and animation timing. The GPU draws the scene procedurally in `drive.frag`. Omarchy compiles the shader locally, so no video files or precompiled shaders are needed.

The animation aims for about 30 FPS. To check frame rate and CPU use on your machine, run

```sh
omarchy agent look screensaver midnight-drive
```
