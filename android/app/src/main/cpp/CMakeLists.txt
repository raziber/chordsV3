cmake_minimum_required(VERSION 3.22)
project(tuner)

add_library(tuner SHARED
  jsi/TunerJsi.cpp
  pitch/PitchDetector.cpp
)

find_package(ReactAndroid REQUIRED CONFIG)
find_library(log-lib log)

target_include_directories(tuner PRIVATE ${CMAKE_SOURCE_DIR})

target_link_libraries(tuner
  ReactAndroid::jsi
  ${log-lib}
)
