# CMakeLists.txt
# Purpose: Build native tuner library
# Author: Razi Berg

cmake_minimum_required(VERSION 3.4.1)

add_library(
  tuner
  SHARED
  stub.cpp
)
