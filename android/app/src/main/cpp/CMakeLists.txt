# Minimal CMake file for tuner native library
# Author: Razi Berg

cmake_minimum_required(VERSION 3.10)

project(tuner)

add_library(tuner SHARED stub.cpp)
