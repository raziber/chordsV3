package com.raziber.chordsV3.tuner

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.turbomodule.core.CallInvokerHolderImpl

// Loads tuner native lib and installs JSI bindings.
// Author: Razi Berg
object TunerInstaller {
  init {
    System.loadLibrary("tuner")
  }

  private external fun nativeInstall(jsiPtr: Long, holder: CallInvokerHolderImpl)

  fun install(context: ReactApplicationContext) {
    val jsContext = context.javaScriptContextHolder.get()
    if (jsContext == 0L) return
    val holder = context.catalystInstance?.jsCallInvokerHolder as? CallInvokerHolderImpl
    holder?.let { nativeInstall(jsContext, it) }
  }
}

