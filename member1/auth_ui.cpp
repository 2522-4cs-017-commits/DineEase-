#include "auth_ui.h"
using namespace std;

SessionUser loginStaff(const string& username, const string& password) {
    if (username.empty() || password.empty()) {
        return {"", "", false};
    }
    if (username == "admin")    return {username, "Admin", true};
    if (username == "waiter1")  return {username, "Waiter", true};
    if (username == "kitchen1") return {username, "Kitchen", true};
    if (username == "cashier1") return {username, "Cashier", true};
    return {"", "", false};
}

void logoutStaff(SessionUser& session) {
    session.username.clear();
    session.role.clear();
    session.loggedIn = false;
}

bool canAccessScreen(const SessionUser& session, const string& screenName) {
    if (!session.loggedIn) return false;
    if (session.role == "Admin") return true;
    if (session.role == "Waiter") return screenName == "menu" || screenName == "orders";
    if (session.role == "Kitchen") return screenName == "kitchen";
    if (session.role == "Cashier") return screenName == "billing";
    return false;
}