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

  init {
    SoLoader.loadLibrary("tuner")
  }

  // ================= Native Calls =================
  @ReactMethod(isBlockingSynchronousMethod = true)
  fun install(): Boolean {
    // Avoid compile-time dependency: reflect getRuntimeExecutor()
    val exec: Any? = try {
      val m = ctx.javaClass.getMethod("getRuntimeExecutor")
      m.invoke(ctx)
    } catch (t: Throwable) {
      Log.e("TunerInstaller", "RuntimeExecutor unavailable", t)
      null
    }

    if (exec == null) return false
    nativeInstall(exec)
    return true
  }

  // NOTE: accept Object to keep Kotlin independent of the class
  private external fun nativeInstall(executor: Any)
}
