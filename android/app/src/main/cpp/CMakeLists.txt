# CMakeLists.txt
# Purpose: build tuner native library.
# Author: Razi Berg

cmake_minimum_required(VERSION 3.22.1)
project(tuner)

add_library(
  tuner
  SHARED
  stub.cpp
)
