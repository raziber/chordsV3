#include <jni.h>
#include <jsi/jsi.h>
#include <ReactCommon/CallInvokerHolder.h>
#include <thread>
#include <atomic>
#include <chrono>

using namespace facebook;

// Registers global Tuner object with fake pitch emitter.
// Author: Razi Berg
namespace tuner {

std::shared_ptr<react::CallInvoker> callInvoker;
std::shared_ptr<jsi::Function> subscriber;
std::thread worker;
std::atomic<bool> running{false};
jsi::Runtime* runtime = nullptr;

void emitPitch() {
  if (callInvoker && subscriber && runtime) {
    callInvoker->invokeAsync([]() {
      if (subscriber && runtime) {
        subscriber->call(*runtime, jsi::Value(440.0));
      }
    });
  }
}

void start() {
  if (running) {
    return;
  }
  running = true;
  worker = std::thread([]() {
    while (running) {
      std::this_thread::sleep_for(std::chrono::milliseconds(500));
      emitPitch();
    }
  });
}

void stop() {
  running = false;
  if (worker.joinable()) {
    worker.join();
  }
}

jsi::Value startFn(jsi::Runtime& rt, const jsi::Value&, const jsi::Value*, size_t) {
  start();
  return jsi::Value::undefined();
}

jsi::Value stopFn(jsi::Runtime& rt, const jsi::Value&, const jsi::Value*, size_t) {
  stop();
  return jsi::Value::undefined();
}

jsi::Value subscribeFn(jsi::Runtime& rt, const jsi::Value&, const jsi::Value* args, size_t count) {
  if (count >= 1 && args[0].isObject() && args[0].asObject(rt).isFunction(rt)) {
    subscriber = std::make_shared<jsi::Function>(args[0].asObject(rt).asFunction(rt));
  }
  return jsi::Value::undefined();
}

void install(jsi::Runtime& rt) {
  runtime = &rt;
  auto tunerObj = jsi::Object(rt);
  tunerObj.setProperty(rt, "start", jsi::Function::createFromHostFunction(rt, jsi::PropNameID::forUtf8(rt, "start"), 0, startFn));
  tunerObj.setProperty(rt, "stop", jsi::Function::createFromHostFunction(rt, jsi::PropNameID::forUtf8(rt, "stop"), 0, stopFn));
  tunerObj.setProperty(rt, "subscribe", jsi::Function::createFromHostFunction(rt, jsi::PropNameID::forUtf8(rt, "subscribe"), 1, subscribeFn));
  rt.global().setProperty(rt, "Tuner", std::move(tunerObj));
}

} // namespace tuner

extern "C" JNIEXPORT void JNICALL
Java_com_raziber_chordsV3_tuner_TunerInstaller_nativeInstall(JNIEnv* env, jobject, jlong jsiPtr, jobject callInvokerHolder) {
  auto runtime = reinterpret_cast<jsi::Runtime*>(jsiPtr);
  auto holder = react::CallInvokerHolder::fromJava(env, callInvokerHolder);
  tuner::callInvoker = holder->getCallInvoker();
  tuner::install(*runtime);
}

