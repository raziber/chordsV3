#include <jni.h>
#include <jsi/jsi.h>
#include <react/jni/JRuntimeExecutor.h>

// Registers global Tuner object emitting a fake frame.
// Author: Razi Berg
using namespace facebook;

static void installTuner(jsi::Runtime& rt) {
  // Tuner.start(): no-op for now
  auto start = jsi::Function::createFromHostFunction(
      rt, jsi::PropNameID::forUtf8(rt, "start"), 1,
      [](jsi::Runtime& rt, const jsi::Value&, const jsi::Value*, size_t) -> jsi::Value {
        return jsi::Value::undefined();
      });

  // Tuner.stop(): no-op
  auto stop = jsi::Function::createFromHostFunction(
      rt, jsi::PropNameID::forUtf8(rt, "stop"), 0,
      [](jsi::Runtime& rt, const jsi::Value&, const jsi::Value*, size_t) -> jsi::Value {
        return jsi::Value::undefined();
      });

  // Tuner.subscribe(cb): call cb once with a fake frame, return unsubscribe no-op
  auto subscribe = jsi::Function::createFromHostFunction(
      rt, jsi::PropNameID::forUtf8(rt, "subscribe"), 1,
      [](jsi::Runtime& rt, const jsi::Value&, const jsi::Value* args, size_t count) -> jsi::Value {
        if (count < 1 || !args[0].isObject() || !args[0].asObject(rt).isFunction(rt)) {
          return jsi::Value::undefined();
        }
        auto cb = args[0].asObject(rt).asFunction(rt);
        jsi::Object frame(rt);
        frame.setProperty(rt, "hz", 440.0);
        frame.setProperty(rt, "confidence", 1.0);
        frame.setProperty(rt, "rms", 0.1);
        frame.setProperty(rt, "t", 0.0);
        cb.call(rt, frame);
        return jsi::Function::createFromHostFunction(
            rt, jsi::PropNameID::forUtf8(rt, "unsubscribe"), 0,
            [](jsi::Runtime& rt, const jsi::Value&, const jsi::Value*, size_t) -> jsi::Value {
              return jsi::Value::undefined();
            });
      });

  jsi::Object tuner(rt);
  tuner.setProperty(rt, "start", std::move(start));
  tuner.setProperty(rt, "stop", std::move(stop));
  tuner.setProperty(rt, "subscribe", std::move(subscribe));
  rt.global().setProperty(rt, "Tuner", std::move(tuner));
}

extern "C"
JNIEXPORT void JNICALL
Java_com_raziber_chordsV3_tuner_TunerInstaller_nativeInstall(
    JNIEnv* env, jobject /*thiz*/, jobject jexecutor) {
  auto executor = react::JRuntimeExecutor::fromJava(env, jexecutor);
  executor([&](jsi::Runtime& rt) {
    installTuner(rt);
  });
}
