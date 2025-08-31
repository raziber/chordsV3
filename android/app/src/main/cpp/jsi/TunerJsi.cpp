#include <jni.h>
#include <jsi/jsi.h>
#include <react/jni/JRuntimeExecutor.h>
#include <atomic>
#include <chrono>
#include <memory>
#include <thread>

// Registers global Tuner object emitting fake frames on an interval.
// Author: Razi Berg
using namespace facebook;

static react::RuntimeExecutor g_executor;
static std::shared_ptr<jsi::Function> g_callback;
static std::atomic_bool g_running{false};
static std::thread g_thread;

static void startLoop() {
  if (g_running) return;
  g_running = true;
  g_thread = std::thread([] {
    using namespace std::chrono_literals;
    while (g_running) {
      if (g_executor && g_callback) {
        g_executor([](jsi::Runtime& rt) {
          jsi::Object frame(rt);
          frame.setProperty(rt, "hz", 440.0);
          frame.setProperty(rt, "confidence", 1.0);
          frame.setProperty(rt, "rms", 0.1);
          frame.setProperty(rt, "t", 0.0);
          g_callback->call(rt, frame);
        });
      }
      std::this_thread::sleep_for(500ms);
    }
  });
}

static void stopLoop() {
  if (!g_running) return;
  g_running = false;
  if (g_thread.joinable()) {
    g_thread.join();
  }
}

static void installTuner(jsi::Runtime& rt) {
  auto start = jsi::Function::createFromHostFunction(
      rt, jsi::PropNameID::forUtf8(rt, "start"), 0,
      [](jsi::Runtime& rt, const jsi::Value&, const jsi::Value*, size_t) -> jsi::Value {
        startLoop();
        return jsi::Value::undefined();
      });

  auto stop = jsi::Function::createFromHostFunction(
      rt, jsi::PropNameID::forUtf8(rt, "stop"), 0,
      [](jsi::Runtime& rt, const jsi::Value&, const jsi::Value*, size_t) -> jsi::Value {
        stopLoop();
        return jsi::Value::undefined();
      });

  auto subscribe = jsi::Function::createFromHostFunction(
      rt, jsi::PropNameID::forUtf8(rt, "subscribe"), 1,
      [](jsi::Runtime& rt, const jsi::Value&, const jsi::Value* args, size_t count) -> jsi::Value {
        if (count < 1 || !args[0].isObject() || !args[0].asObject(rt).isFunction(rt)) {
          return jsi::Value::undefined();
        }
        g_callback = std::make_shared<jsi::Function>(args[0].asObject(rt).asFunction(rt));
        return jsi::Function::createFromHostFunction(
            rt, jsi::PropNameID::forUtf8(rt, "unsubscribe"), 0,
            [](jsi::Runtime& rt, const jsi::Value&, const jsi::Value*, size_t) -> jsi::Value {
              g_callback.reset();
              return jsi::Value::undefined();
            });
      });

  jsi::Object tuner(rt);
  tuner.setProperty(rt, "start", std::move(start));
  tuner.setProperty(rt, "stop", std::move(stop));
  tuner.setProperty(rt, "subscribe", std::move(subscribe));
  rt.global().setProperty(rt, "Tuner", std::move(tuner));
}

extern "C" JNIEXPORT void JNICALL
Java_com_raziber_chordsV3_tuner_TunerInstaller_nativeInstall(
    JNIEnv* env, jobject /*thiz*/, jobject jexecutor) {
  g_executor = react::JRuntimeExecutor::fromJava(env, jexecutor);
  g_executor([](jsi::Runtime& rt) {
    installTuner(rt);
  });
}

