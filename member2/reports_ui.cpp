#include "reports_ui.h"
#include <fstream>
using namespace std;

DailyReportSummary buildDailyReport(const AppStore& store, const string& date) {
    DailyReportSummary summary;
    for (const auto& bill : store.bills) {
        if (bill.date == date) {
            summary.totalBills++;
            summary.totalRevenue += bill.total;
            summary.totalTax += bill.tax;
        }
    }
    return summary;
}

bool backupStoreFile(const string& backupPath) {
    ifstream src("dineease_db.txt", ios::binary);
    ofstream dst(backupPath, ios::binary);
    if (!src.is_open() || !dst.is_open()) return false;
    dst << src.rdbuf();
    return true;
}