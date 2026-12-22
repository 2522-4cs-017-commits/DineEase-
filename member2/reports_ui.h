#pragma once
#include "../shared/store.h"
#include <string>
using namespace std;

struct DailyReportSummary {
    int totalBills = 0;
    double totalRevenue = 0.0;
    double totalTax = 0.0;
};

DailyReportSummary buildDailyReport(const AppStore& store, const string& date);
bool backupStoreFile(const string& backupPath);