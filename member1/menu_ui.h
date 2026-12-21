#pragma once
#include "../shared/store.h"
#include <string>
using namespace std;

bool addDishToStore(AppStore& store, const string& id, const string& name,
                    const string& category, double price);
bool toggleDishAvailability(AppStore& store, const string& id);
bool deleteDishFromStore(AppStore& store, const string& id);