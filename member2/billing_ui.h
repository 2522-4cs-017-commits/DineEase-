#pragma once
#include "../shared/store.h"
#include <string>
using namespace std;

bool generateTableBill(AppStore& store, int tableNumber, double discountPercent,
                       const string& paymentMethod, const string& date,
                       BillRecord& outBill, string& errorMsg);
double splitBillEqually(double total, int peopleCount);
bool saveReceiptFile(const AppStore& store, const BillRecord& bill, const string& folderPath = "receipts");