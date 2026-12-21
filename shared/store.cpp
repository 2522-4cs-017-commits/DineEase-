#include "store.h"
#include <fstream>
using namespace std;

AppStore loadStore(const string& filePath) {
    AppStore store;
    ifstream in(filePath);
    if (!in.is_open()) {
        store.tables.push_back({1, 4, "Free"});
        store.tables.push_back({2, 2, "Free"});
        store.tables.push_back({3, 6, "Free"});
        store.menu.push_back({"M101", "Chicken Biryani", "Main", 600.0, true});
        store.menu.push_back({"M102", "Chicken Karahi", "Main", 1800.0, true});
        store.menu.push_back({"M103", "Raita", "Side", 150.0, true});
        return store;
    }

    string tag;
    while (in >> tag) {
        if (tag == "SETTINGS") {
            in >> store.gstRate >> store.discountLimit;
        } else if (tag == "TABLE") {
            TableInfo t;
            in >> t.number >> t.capacity >> t.status;
            store.tables.push_back(t);
        } else if (tag == "MENU") {
            MenuItem m;
            in >> m.id >> m.category >> m.price >> m.available;
            getline(in >> ws, m.name);
            store.menu.push_back(m);
        }
    }
    return store;
}

bool saveStore(const AppStore& store, const string& filePath) {
    ofstream out(filePath);
    if (!out.is_open()) return false;

    out << "SETTINGS " << store.gstRate << " " << store.discountLimit << "\n";
    for (const auto& t : store.tables) {
        out << "TABLE " << t.number << " " << t.capacity << " " << t.status << "\n";
    }
    for (const auto& m : store.menu) {
        out << "MENU " << m.id << " " << m.category << " " << m.price << " "
            << m.available << " " << m.name << "\n";
    }
    return true;
}