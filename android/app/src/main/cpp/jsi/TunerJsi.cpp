#include <jni.h>
#include <jsi/jsi.h>
#include "../pitch/PitchDetector.hpp"

using namespace facebook;

static std::shared_ptr<PitchDetector> detector;
static std::shared_ptr<jsi::Function> callback;
static jsi::Runtime* runtimePtr = nullptr;
static jclass moduleClass = nullptr;
static jmethodID startId = nullptr;
static jmethodID stopId = nullptr;
static JavaVM* g_vm = nullptr;

static JNIEnv* getEnv() {
  JNIEnv* env = nullptr;
  if (g_vm->GetEnv(reinterpret_cast<void**>(&env), JNI_VERSION_1_6) != JNI_OK) {
    g_vm->AttachCurrentThread(&env, nullptr);
  }
  return env;
}

static jsi::Value start(jsi::Runtime& rt, const jsi::Value&, const jsi::Value* args, size_t count) {
  int sr = 48000;
  int window = 2048;
  int hop = 256;
  if (count > 0 && args[0].isObject()) {
    auto o = args[0].asObject(rt);
    if (o.hasProperty(rt, "sampleRate")) sr = static_cast<int>(o.getNumber(rt, "sampleRate"));
    if (o.hasProperty(rt, "window")) window = static_cast<int>(o.getNumber(rt, "window"));
    if (o.hasProperty(rt, "hop")) hop = static_cast<int>(o.getNumber(rt, "hop"));
  }
  JNIEnv* env = getEnv();
  env->CallStaticVoidMethod(moduleClass, startId, sr, window, hop);
  return jsi::Value::undefined();
}

static jsi::Value stop(jsi::Runtime& rt, const jsi::Value&, const jsi::Value*, size_t) {
  JNIEnv* env = getEnv();
  env->CallStaticVoidMethod(moduleClass, stopId);
  return jsi::Value::undefined();
}

static jsi::Value subscribe(jsi::Runtime& rt, const jsi::Value&, const jsi::Value* args, size_t count) {
  if (count < 1 || !args[0].isObject()) return jsi::Value::undefined();
  callback = std::make_shared<jsi::Function>(args[0].asObject(rt).asFunction(rt));
  auto unsubscribe = jsi::Function::createFromHostFunction(
      rt, jsi::PropNameID::forAscii(rt, "unsubscribe"), 0,
      [](jsi::Runtime& rt, const jsi::Value&, const jsi::Value*, size_t) {
        callback.reset();
        return jsi::Value::undefined();
      });
  return unsubscribe;
}

static void install(jsi::Runtime& rt) {
  runtimePtr = &rt;
  JNIEnv* env = getEnv();
  jclass cls = env->FindClass("com/raziber/chordsV3/tuner/TunerModule");
  moduleClass = (jclass)env->NewGlobalRef(cls);
  startId = env->GetStaticMethodID(moduleClass, "start", "(III)V");
  stopId = env->GetStaticMethodID(moduleClass, "stop", "()V");

  jsi::Object tuner(rt);
  tuner.setProperty(rt, "start", jsi::Function::createFromHostFunction(rt, jsi::PropNameID::forAscii(rt, "start"), 1, start));
  tuner.setProperty(rt, "stop", jsi::Function::createFromHostFunction(rt, jsi::PropNameID::forAscii(rt, "stop"), 0, stop));
  tuner.setProperty(rt, "subscribe",
      jsi::Function::createFromHostFunction(rt, jsi::PropNameID::forAscii(rt, "subscribe"), 1, subscribe));
  rt.global().setProperty(rt, "Tuner", std::move(tuner));
}

extern "C" JNIEXPORT void JNICALL
Java_com_raziber_chordsV3_tuner_TunerInstaller_nativeInstall(JNIEnv* env, jclass, jlong ptr) {
  install(*reinterpret_cast<jsi::Runtime*>(ptr));
}

extern "C" JNIEXPORT void JNICALL
Java_com_raziber_chordsV3_tuner_TunerModule_nativeInit(JNIEnv*, jclass, jint sr, jint window, jint hop) {
  detector = std::make_shared<PitchDetector>(sr, window, hop);
}

extern "C" JNIEXPORT void JNICALL
Java_com_raziber_chordsV3_tuner_TunerModule_nativeStop(JNIEnv*, jclass) {
  detector.reset();
}

extern "C" JNIEXPORT void JNICALL
Java_com_raziber_chordsV3_tuner_TunerModule_nativePush(JNIEnv* env, jclass, jshortArray data, jint n) {
  if (!detector) return;
  jshort* ptr = env->GetShortArrayElements(data, nullptr);
  detector->push(ptr, n);
  env->ReleaseShortArrayElements(data, ptr, 0);
  if (callback && runtimePtr) {
    PitchResult r;
    if (detector->poll(r)) {
      jsi::Object obj(*runtimePtr);
      obj.setProperty(*runtimePtr, "hz", r.hz);
      obj.setProperty(*runtimePtr, "confidence", r.confidence);
      obj.setProperty(*runtimePtr, "rms", r.rms);
      obj.setProperty(*runtimePtr, "t", r.t);
      callback->call(*runtimePtr, obj);
    }
  }
}

extern "C" JNIEXPORT jint JNICALL JNI_OnLoad(JavaVM* vm, void*) {
  g_vm = vm;
  return JNI_VERSION_1_6;
}
