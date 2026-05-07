// PurchaseModule.jsx
import { useEffect, useState } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "/src/components/ui/tabs";
import { Card } from "/src/components/ui/card";

import VendorsModule from "./shared/VendorsModule";
import PurchaseOrdersModule from "./shared/PurchaseOrdersModule";
import PurchaseReceiptsModule from "./shared/PurchaseReceiptsModule";
import PurchaseBillsModule from "./shared/PurchaseBillsModule";
import VendorPaymentsModule from "./shared/VendorPaymentsModule";

import {
  Package,
  Users,
  FileText,
  Receipt,
  CreditCard,
  TrendingUp,
} from "lucide-react";

import { db } from "/src/firebase/config";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";

export default function PurchaseModule() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [vendors, setVendors] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [bills, setBills] = useState([]);

  useEffect(() => {
    const unsubVendors = onSnapshot(
      query(collection(db, "vendors"), orderBy("createdAt", "desc")),
      (snap) => {
        setVendors(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubPO = onSnapshot(
      query(collection(db, "purchaseOrders"), orderBy("createdAt", "desc")),
      (snap) => {
        setPurchaseOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubBills = onSnapshot(
      query(collection(db, "purchaseBills"), orderBy("createdAt", "desc")),
      (snap) => {
        setBills(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    return () => {
      unsubVendors();
      unsubPO();
      unsubBills();
    };
  }, []);

  const activeVendors = vendors.filter((v) => v.status === "Active").length;
  const pendingPOs = purchaseOrders.filter(
    (po) => po.status !== "Closed" && po.status !== "Cancelled"
  ).length;

  const totalPurchaseValue = purchaseOrders.reduce(
    (sum, po) => sum + (po.totalAmount || 0),
    0
  );

  const outstandingAmount = bills.reduce(
    (sum, bill) => sum + (bill.balanceAmount || 0),
    0
  );

  const overdueBills = bills.filter((bill) => {
    if (bill.status === "Paid") return false;
    if (!bill.dueDate) return false;
    return new Date(bill.dueDate) < new Date();
  }).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* HEADER */}
      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center shadow-lg">
              <Package className="w-6 h-6 text-white" />
            </div>
            Purchase Management
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage vendors, purchase orders, receipts, bills, and payments
          </p>
        </div>
      </div>

      {/* TABS */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* ⭐ MOBILE SCROLLABLE TABS ⭐ */}
        <TabsList
          className="
    /* Mobile */
    flex overflow-x-auto whitespace-nowrap gap-2 p-1 scrollbar-hide bg-slate-100 rounded-lg
    /* Desktop */
    md:grid md:grid-cols-6 md:w-auto md:overflow-visible md:whitespace-normal md:gap-1
  "
        >
          {[
            { value: "dashboard", label: "Dashboard" },
            { value: "vendors", label: "Vendors" },
            { value: "orders", label: "Purchase Orders" },
            { value: "payments", label: "Payments" },
          ].map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className={`
        shrink-0 px-4 py-2 text-sm font-medium rounded-md transition-all
        ${
          activeTab === tab.value
            ? "bg-white shadow border border-slate-300 text-primary"
            : "text-gray-600 hover:bg-slate-200"
        }
      `}
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* DASHBOARD CONTENT */}
        <TabsContent value="dashboard" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Purchase */}
            <Card className="p-6 bg-linear-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Total Purchase Value
                  </p>
                  <p className="text-2xl font-bold mt-1">
                    ₹{totalPurchaseValue.toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </Card>

            {/* Outstanding */}
            <Card className="p-6 bg-linear-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Outstanding Amount
                  </p>
                  <p className="text-2xl font-bold mt-1">
                    ₹{outstandingAmount.toLocaleString()}
                  </p>
                  {overdueBills > 0 && (
                    <p className="text-xs text-orange-500 mt-1">
                      {overdueBills} overdue bills
                    </p>
                  )}
                </div>
                <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-orange-500" />
                </div>
              </div>
            </Card>

            {/* Pending POs */}
            <Card className="p-6 bg-linear-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending POs</p>
                  <p className="text-2xl font-bold mt-1">{pendingPOs}</p>
                </div>
                <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center">
                  <FileText className="w-6 h-6 text-purple-500" />
                </div>
              </div>
            </Card>

            {/* Active Vendors */}
            <Card className="p-6 bg-linear-to-br from-green-500/10 to-green-600/10 border-green-500/20">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Active Vendors
                  </p>
                  <p className="text-2xl font-bold mt-1">{activeVendors}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Total: {vendors.length}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-500" />
                </div>
              </div>
            </Card>
          </div>

          {/* RECENT PURCHASE ORDERS */}
          <Card className="p-4 sm:p-6">
  <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">
    Recent Purchase Orders
  </h3>

  {purchaseOrders.length === 0 ? (
    <p className="text-muted-foreground text-center py-6 sm:py-8 text-sm sm:text-base">
      No purchase orders yet.
    </p>
  ) : (
    <div className="space-y-3">
      {purchaseOrders.slice(0, 5).map((po) => (
        <div
          key={po.id}
          className="p-3 sm:p-4 bg-muted/30 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
        >
          {/* Left - PO info */}
          <div className="flex-1">
            <p className="text-sm sm:text-base font-semibold truncate">
              {po.poNumber}
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground truncate">
              {po.vendorName}
            </p>
          </div>

          {/* Right - Amount & Status */}
          <div className="flex flex-col items-end">
            <p className="text-sm sm:text-base font-semibold">
              ₹{po.totalAmount.toLocaleString()}
            </p>

            <p
              className={`text-[10px] sm:text-xs px-2 py-1 mt-1 rounded-full whitespace-nowrap ${
                po.status === "Fully Received"
                  ? "bg-green-500/20 text-green-600"
                  : po.status === "Partially Received"
                  ? "bg-blue-500/20 text-blue-600"
                  : po.status === "Sent"
                  ? "bg-purple-500/20 text-purple-600"
                  : "bg-gray-300/40 text-gray-600"
              }`}
            >
              {po.status}
            </p>
          </div>
        </div>
      ))}
    </div>
  )}
</Card>

        </TabsContent>

        {/* SUB MODULES */}
        <TabsContent value="vendors">
          <VendorsModule />
        </TabsContent>

        <TabsContent value="orders">
          <PurchaseOrdersModule />
        </TabsContent>

        <TabsContent value="receipts">
          <PurchaseReceiptsModule />
        </TabsContent>

        <TabsContent value="bills">
          <PurchaseBillsModule />
        </TabsContent>

        <TabsContent value="payments">
          <VendorPaymentsModule />
        </TabsContent>
      </Tabs>
    </div>
  );
}
