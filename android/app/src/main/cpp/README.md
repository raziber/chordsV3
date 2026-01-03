# Tuner Native Module

This directory contains the native C++ implementation for the tuner feature.  
It builds a shared library `tuner` that exposes a small JSI surface to JavaScript.

## Build

The module is compiled via CMake. Gradle includes `externalNativeBuild` pointing to
`CMakeLists.txt` in this folder. Typical debug build happens automatically when
running `npx expo run:android`.

## JSI API

The native library installs a global `Tuner` object with the following methods:

- `start(opts)` – begin microphone capture and pitch detection.
- `stop()` – stop capture.
- `subscribe(cb)` – receive `PitchFrame` updates; returns an unsubscribe function.

`PitchFrame` values contain `hz`, `confidence`, `rms`, and `t` (seconds).

The C++ core is platform agnostic and can be reused for iOS and web targets.
