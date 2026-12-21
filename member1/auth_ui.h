#pragma once
#include <string>
using namespace std;

struct SessionUser {
    string username;
    string role;
    bool loggedIn = false;
};

SessionUser loginStaff(const string& username, const string& password);
void logoutStaff(SessionUser& session);
bool canAccessScreen(const SessionUser& session, const string& screenName);