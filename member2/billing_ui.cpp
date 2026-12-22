#include "billing_ui.h"
#include <fstream>
using namespace std;

bool generateTableBill(AppStore& store, int tableNumber, double discountPercent,
                       const string& paymentMethod, const string& date,
                       BillRecord& outBill, string& errorMsg) {
    if (discountPercent > store.discountLimit) {
        errorMsg = "Discount exceeds limit. Admin approval required.";
        return false;
    }

    for (auto& order : store.orders) {
        if (order.tableNumber == tableNumber && order.status != "Paid" && order.status != "Cancelled") {
            double subtotal = 0.0;
            for (const auto& item : order.items) {
                subtotal += item.price * item.qty;
            }
            double tax = subtotal * (store.gstRate / 100.0);
            double discount = subtotal * (discountPercent / 100.0);

            outBill = {
                "B" + to_string(1001 + store.bills.size()),
                tableNumber,
                subtotal,
                tax,
                discount,
                subtotal + tax - discount,
                paymentMethod,
                date
            };

            store.bills.push_back(outBill);
            order.status = "Paid";
            for (auto& table : store.tables) {
                if (table.number == tableNumber) {
                    table.status = "Free";
                }
            }
            return saveStore(store);
        }
    }
    errorMsg = "No active order for this table.";
    return false;
}

double splitBillEqually(double total, int peopleCount) {
    if (peopleCount <= 0) return total;
    return total / peopleCount;
}

bool saveReceiptFile(const AppStore& store, const BillRecord& bill, const string& folderPath) {
    string filePath = folderPath + "/" + bill.id + ".txt";
    ofstream out(filePath);
    if (!out.is_open()) return false;

    out << store.restaurantName << "\n";
    out << "Bill ID: " << bill.id << "\n";
    out << "Table: " << bill.tableNumber << "\n";
    out << "Date: " << bill.date << "\n";
    out << "Subtotal: " << bill.subtotal << "\n";
    out << "GST: " << bill.tax << "\n";
    out << "Discount: " << bill.discount << "\n";
    out << "Total: " << bill.total << "\n";
    out << "Payment: " << bill.paymentMethod << "\n";
    return true;
}