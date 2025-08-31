# Builds tuner native library
# Author: Razi Berg
cmake_minimum_required(VERSION 3.22)
project(tuner)
set(CMAKE_CXX_STANDARD 17)

add_library(tuner SHARED
  jsi/TunerJsi.cpp
)

find_package(ReactAndroid REQUIRED CONFIG)
find_package(fbjni REQUIRED CONFIG)

target_link_libraries(tuner
  log
  ReactAndroid::jsi
  ReactAndroid::reactnative
  ReactAndroid::reactnativejni
  fbjni::fbjni
)
