#include "orders_ui.h"
using namespace std;

bool addTableToStore(AppStore& store, int number, int capacity, string& errorMsg) {
    if (number <= 0 || capacity <= 0) {
        errorMsg = "Table number and capacity must be positive.";
        return false;
    }
    for (const auto& table : store.tables) {
        if (table.number == number) {
            errorMsg = "Table number already exists.";
            return false;
        }
    }
    store.tables.push_back({number, capacity, "Free"});
    return saveStore(store);
}

bool createTableOrder(AppStore& store, int tableNumber, const string& waiterName,
                      const vector<OrderItem>& items, string& errorMsg) {
    if (items.empty()) {
        errorMsg = "Add at least one item.";
        return false;
    }

    OrderRecord order;
    order.id = "O" + to_string(1001 + store.orders.size());
    order.tableNumber = tableNumber;
    order.waiterName = waiterName;
    order.items = items;
    order.status = "Placed";
    store.orders.push_back(order);

    for (auto& table : store.tables) {
        if (table.number == tableNumber) {
            table.status = "Occupied";
        }
    }
    return saveStore(store);
}

bool cancelTableOrder(AppStore& store, const string& orderId, string& errorMsg) {
    for (auto& order : store.orders) {
        if (order.id == orderId) {
            for (const auto& item : order.items) {
                if (item.status == "Ready") {
                    errorMsg = "Cannot cancel after an item is Ready.";
                    return false;
                }
            }
            order.status = "Cancelled";
            for (auto& table : store.tables) {
                if (table.number == order.tableNumber) {
                    table.status = "Free";
                }
            }
            return saveStore(store);
        }
    }
    errorMsg = "Order not found.";
    return false;
}