package com.raziber.chordsV3.tuner

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.runtime.RuntimeExecutor
import com.facebook.soloader.SoLoader

// Provides native bridge to install Tuner JSI object.
// Author: Razi Berg
class TunerInstaller(private val ctx: ReactApplicationContext) :
  ReactContextBaseJavaModule(ctx) {

  override fun getName() = "TunerInstaller"

  init { SoLoader.loadLibrary("tuner") }

  // ================= Native Calls =================
  @ReactMethod(isBlockingSynchronousMethod = true)
  fun install(): Boolean {
    nativeInstall(ctx.runtimeExecutor)
    return true
  }

  private external fun nativeInstall(executor: RuntimeExecutor)
}
