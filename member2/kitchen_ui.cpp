#include "kitchen_ui.h"
using namespace std;

vector<OrderRecord> getPendingKitchenOrders(const AppStore& store) {
    vector<OrderRecord> queue;
    for (const auto& order : store.orders) {
        if (order.status == "Placed" || order.status == "Preparing") {
            queue.push_back(order);
        }
    }
    return queue;
}

bool setOrderKitchenStatus(AppStore& store, const string& orderId, const string& status) {
    for (auto& order : store.orders) {
        if (order.id == orderId) {
            order.status = status;
            for (auto& item : order.items) {
                item.status = status;
            }
            return saveStore(store);
        }
    }
    return false;
}

vector<OrderRecord> getReadyOrdersForWaiter(const AppStore& store) {
    vector<OrderRecord> readyOrders;
    for (const auto& order : store.orders) {
        if (order.status == "Ready") {
            readyOrders.push_back(order);
        }
    }
    return readyOrders;
}