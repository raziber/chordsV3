cmake_minimum_required(VERSION 3.9.0)

project(tuner)

add_library(tuner SHARED
    jsi/TunerJsi.cpp
)

set_target_properties(tuner PROPERTIES
    CXX_STANDARD 17
    CXX_STANDARD_REQUIRED ON
    POSITION_INDEPENDENT_CODE ON
)

target_compile_definitions(tuner PRIVATE -DFOLLY_NO_CONFIG=1)

find_package(ReactAndroid REQUIRED CONFIG)
find_package(fbjni REQUIRED CONFIG)

find_library(log-lib log)

target_link_libraries(tuner
    ReactAndroid::jsi
    ReactAndroid::reactnative
    fbjni::fbjni
    ${log-lib}
)

