package com.raziber.chordsV3.tuner

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.runtime.RuntimeExecutor
import com.facebook.soloader.SoLoader

// Provides native bridge to install Tuner JSI object.
// Author: Razi Berg
@ReactModule(name = "TunerInstaller")
class TunerInstaller(private val ctx: ReactApplicationContext) :
  ReactContextBaseJavaModule(ctx) {

  init {
    SoLoader.loadLibrary("tuner")
  }

  override fun getName() = "TunerInstaller"

  // ================= Native Calls =================
  @ReactMethod(isBlockingSynchronousMethod = true)
  fun install(): Boolean {
    nativeInstall(ctx.runtimeExecutor)
    return true
  }

  private external fun nativeInstall(executor: RuntimeExecutor)
}
