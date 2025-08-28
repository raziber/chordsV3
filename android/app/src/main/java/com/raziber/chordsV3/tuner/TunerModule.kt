package com.raziber.chordsV3.tuner

// Handles microphone capture and forwards audio to native pitch detector.
// Author: Razi Berg

import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import android.os.Process
import kotlin.concurrent.thread

object TunerModule {
  private var record: AudioRecord? = null
  private var running = false

  @JvmStatic
  fun start(sampleRate: Int, window: Int, hop: Int) {
    nativeInit(sampleRate, window, hop)
    val min = AudioRecord.getMinBufferSize(
      sampleRate,
      AudioFormat.CHANNEL_IN_MONO,
      AudioFormat.ENCODING_PCM_16BIT
    )
    record = AudioRecord(
      MediaRecorder.AudioSource.VOICE_RECOGNITION,
      sampleRate,
      AudioFormat.CHANNEL_IN_MONO,
      AudioFormat.ENCODING_PCM_16BIT,
      min * 2
    )
    running = true
    thread(name = "TunerAudio") {
      Process.setThreadPriority(Process.THREAD_PRIORITY_AUDIO)
      val buf = ShortArray(hop)
      record?.startRecording()
      while (running) {
        val n = record?.read(buf, 0, buf.size) ?: 0
        if (n > 0) nativePush(buf, n)
      }
      record?.stop()
      record?.release()
      record = null
    }
  }

  @JvmStatic
  fun stop() {
    running = false
    nativeStop()
  }

  private external fun nativeInit(sampleRate: Int, window: Int, hop: Int)
  private external fun nativeStop()
  external fun nativePush(buffer: ShortArray, n: Int)
}
