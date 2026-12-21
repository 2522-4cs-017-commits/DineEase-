#include "menu_ui.h"
#include <algorithm>
using namespace std;

bool addDishToStore(AppStore& store, const string& id, const string& name,
                    const string& category, double price) {
    if (id.empty() || name.empty() || price <= 0.0) return false;
    store.menu.push_back({id, name, category, price, true});
    return saveStore(store);
}

bool toggleDishAvailability(AppStore& store, const string& id) {
    for (auto& dish : store.menu) {
        if (dish.id == id) {
            dish.available = !dish.available;
            return saveStore(store);
        }
    }
    return false;
}

bool deleteDishFromStore(AppStore& store, const string& id) {
    auto oldSize = store.menu.size();
    store.menu.erase(
        remove_if(store.menu.begin(), store.menu.end(),
                  [&](const MenuItem& dish) { return dish.id == id; }),
        store.menu.end()
    );
    if (store.menu.size() == oldSize) return false;
    return saveStore(store);
}