#pragma once
#include "../shared/store.h"
#include <string>
#include <vector>
using namespace std;

bool addTableToStore(AppStore& store, int number, int capacity, string& errorMsg);
bool createTableOrder(AppStore& store, int tableNumber, const string& waiterName,
                      const vector<OrderItem>& items, string& errorMsg);
bool cancelTableOrder(AppStore& store, const string& orderId, string& errorMsg);