# Builds tuner native library
# Author: Razi Berg
cmake_minimum_required(VERSION 3.22)
project(tuner)

add_library(tuner SHARED
  jsi/TunerJsi.cpp
)

find_library(log-lib log)
target_link_libraries(tuner ${log-lib})
