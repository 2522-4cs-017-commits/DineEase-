#pragma once
#include <string>
#include <vector>
using namespace std;

struct MenuItem {
    string id;
    string name;
    string category;
    double price = 0.0;
    bool available = true;
};

struct TableInfo {
    int number = 0;
    int capacity = 4;
    string status = "Free";
};

struct OrderItem {
    string itemId;
    string name;
    double price = 0.0;
    int qty = 1;
    string note;
    string status = "Placed";
};

struct OrderRecord {
    string id;
    int tableNumber = 0;
    string waiterName;
    vector<OrderItem> items;
    string status = "Placed";
};

struct BillRecord {
    string id;
    int tableNumber = 0;
    double subtotal = 0.0;
    double tax = 0.0;
    double discount = 0.0;
    double total = 0.0;
    string paymentMethod;
    string date;
};

struct AppStore {
    string restaurantName = "DineEase Restaurant";
    double gstRate = 16.0;
    double discountLimit = 20.0;
    vector<MenuItem> menu;
    vector<TableInfo> tables;
    vector<OrderRecord> orders;
    vector<BillRecord> bills;
};

AppStore loadStore(const string& filePath = "dineease_db.txt");
bool saveStore(const AppStore& store, const string& filePath = "dineease_db.txt");