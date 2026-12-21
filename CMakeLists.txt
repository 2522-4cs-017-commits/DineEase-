cmake_minimum_required(VERSION 3.16)
project(DineEaseMember1 CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_executable(dineease_member1
    shared/store.cpp
    member1/auth_ui.cpp
    member1/menu_ui.cpp
    member1/orders_ui.cpp
)

target_include_directories(dineease_member1 PRIVATE
    ${CMAKE_CURRENT_SOURCE_DIR}
    ${CMAKE_CURRENT_SOURCE_DIR}/shared
    ${CMAKE_CURRENT_SOURCE_DIR}/member1
)
