package com.raziber.chordsV3.tuner

import android.util.Log
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.soloader.SoLoader

// Provides native bridge to install Tuner JSI object.
// Author: Razi Berg
class TunerInstaller(private val ctx: ReactApplicationContext) :
  ReactContextBaseJavaModule(ctx) {

  override fun getName() = "TunerInstaller"

  init { SoLoader.loadLibrary("tuner") }

  // ================= Runtime Executor =================
  @ReactMethod(isBlockingSynchronousMethod = true)
  fun install(): Boolean {
    val bridgelessExec = runCatching {
      ctx.javaClass.getMethod("getRuntimeExecutor").invoke(ctx)
    }.getOrNull()
    if (bridgelessExec != null) {
      nativeInstall(bridgelessExec)
      return true
    }

    val catalyst = ctx.catalystInstance ?: run {
      Log.w("TunerInstaller", "No Catalyst instance yet (RN not ready)")
      return false
    }
    val classicExec = runCatching {
      catalyst.javaClass.getMethod("getRuntimeExecutor").invoke(catalyst)
    }.getOrNull() ?: return false

    nativeInstall(classicExec)
    return true
  }

  private external fun nativeInstall(executor: Any)
}
