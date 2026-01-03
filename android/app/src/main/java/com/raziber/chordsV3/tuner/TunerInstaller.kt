package com.raziber.chordsV3.tuner

// Loads the native tuner library and installs JSI bindings.
// Author: Razi Berg

import com.facebook.react.bridge.ReactContext

object TunerInstaller {
  init {
    System.loadLibrary("tuner")
  }

  @JvmStatic
  fun install(context: ReactContext?) {
    val ptr = context?.javaScriptContextHolder?.get() ?: return
    nativeInstall(ptr)
  }

  private external fun nativeInstall(jsiPtr: Long)
}
