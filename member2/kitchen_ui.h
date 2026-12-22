#pragma once
#include "../shared/store.h"
#include <string>
#include <vector>
using namespace std;

vector<OrderRecord> getPendingKitchenOrders(const AppStore& store);
bool setOrderKitchenStatus(AppStore& store, const string& orderId, const string& status);
vector<OrderRecord> getReadyOrdersForWaiter(const AppStore& store);