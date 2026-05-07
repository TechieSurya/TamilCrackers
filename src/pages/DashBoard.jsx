import React, { useEffect, useState, useMemo } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  collectionGroup,
  getDocs,
  where,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "/src/firebase/config";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Calendar as CalendarIcon,
  TrendingUp,
  Package,
  CreditCard,
  RefreshCw,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from "lucide-react";
import {
  subDays,
  startOfMonth,
  endOfMonth,
  subMonths,
  isWithinInterval,
  isValid,
  startOfDay,
  endOfDay,
} from "date-fns";
import { toast } from "sonner";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement
);

// ---- UI Helpers ----

const Card = ({ children, className = "" }) => (
  <div className={`bg-white border border-gray-200 rounded-xl shadow-sm ${className}`}>
    {children}
  </div>
);

const Button = ({ children, onClick, disabled, className = "" }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

const Select = ({ value, onChange, options }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-full appearance-none rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer pr-8"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <div className="absolute right-2 top-2.5 pointer-events-none opacity-50">
      <CalendarIcon className="w-4 h-4" />
    </div>
  </div>
);

const DateInput = ({ value, onChange }) => (
  <input
    type="date"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="h-9 rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
  />
);

const StatCard = ({
  title,
  value,
  icon: Icon,
  accent = "blue",
  subtitle,
  negative = false,
}) => {
  const accentColors = {
    blue: "bg-blue-50 text-blue-600 border-blue-500",
    green: "bg-green-50 text-green-600 border-green-500",
    red: "bg-red-50 text-red-600 border-red-500",
    orange: "bg-orange-50 text-orange-600 border-orange-500",
    purple: "bg-purple-50 text-purple-600 border-purple-500",
    gray: "bg-gray-50 text-gray-600 border-gray-500",
  };

  const cls = accentColors[accent] || accentColors.blue;

  return (
    <Card className={`p-4 border-l-4 ${cls.split(" ").pop()}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase text-gray-500 tracking-wide">
            {title}
          </p>
          <h3
            className={`mt-1 text-2xl font-bold ${negative ? "text-red-600" : "text-gray-900"
              }`}
          >
            {value}
          </h3>
          {subtitle && (
            <p className="mt-1 text-xs text-gray-500 flex items-center gap-1">
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div className={`p-2 rounded-full ${cls}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </Card>
  );
};

// ---- Main Dashboard ----

export default function Dashboard() {
  // raw data
  const [rawLedger, setRawLedger] = useState([]);
  const [rawExpenses, setRawExpenses] = useState([]);
  const [rawSalaries, setRawSalaries] = useState([]);
  const [rawVendors, setRawVendors] = useState([]);
  const [rawInvoices, setRawInvoices] = useState([]);
  const [stockValuation, setStockValuation] = useState(0);

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // filters
  const [filterType, setFilterType] = useState("30"); // last 30 days
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  // ---- Real-time data ----
  useEffect(() => {
    setLoading(true);

    const unsubLedger = onSnapshot(
      query(collection(db, "ledger"), orderBy("createdAt", "desc")),
      (snap) => setRawLedger(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const unsubExpenses = onSnapshot(
      query(collection(db, "expenses"), orderBy("expense_date", "desc")),
      (snap) => setRawExpenses(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const unsubSalaries = onSnapshot(collection(db, "salaries"), (snap) =>
      setRawSalaries(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const unsubVendors = onSnapshot(collection(db, "vendors"), (snap) =>
      setRawVendors(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const unsubInvoices = onSnapshot(
      query(collection(db, "invoices"), orderBy("invoice_date", "desc")),
      (snap) => setRawInvoices(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );

    const unsubBatches = onSnapshot(collectionGroup(db, "batches"), (snap) => {
      let totalVal = 0;
      snap.docs.forEach((doc) => {
        const data = doc.data();
        totalVal += (data.remainingQuantity || 0) * (data.costPerUnit || 0);
      });
      setStockValuation(totalVal);
      setLoading(false);
    });

    return () => {
      unsubLedger();
      unsubExpenses();
      unsubSalaries();
      unsubVendors();
      unsubInvoices();
      unsubBatches();
    };
  }, []);

  // ---- Sync Financials (Revenue + COGS + Income) ----
  const handleSyncFinancials = async () => {
    if (
      !window.confirm(
        "This will scan all invoices and ensure Revenue, COGS, and Income records exist.\n\nMissing COGS will be estimated using current product purchase price."
      )
    )
      return;

    setSyncing(true);
    try {
      const invoicesSnap = await getDocs(collection(db, "invoices"));
      const productsSnap = await getDocs(collection(db, "products"));
      const productMap = {};
      productsSnap.forEach(doc => {
        productMap[doc.id] = doc.data();
      });

      let fixedCount = 0;

      for (const invDoc of invoicesSnap.docs) {
        const inv = invDoc.data();
        if (inv.status === "draft") continue;

        // 1. Check/Fix Revenue
        const revenueQuery = await getDocs(
          query(
            collection(db, "ledger"),
            where("referenceId", "==", invDoc.id),
            where("type", "==", "Revenue")
          )
        );

        if (revenueQuery.empty) {
          await addDoc(collection(db, "ledger"), {
            type: "Revenue",
            description: `Invoice ${inv.invoice_number}`,
            amount: Number(inv.total_amount) || 0,
            referenceId: invDoc.id,
            date: inv.invoice_date,
            createdAt: serverTimestamp(),
          });
          fixedCount++;
        }

        // 2. Check/Fix COGS
        const cogsQuery = await getDocs(
          query(
            collection(db, "ledger"),
            where("referenceId", "==", invDoc.id),
            where("type", "==", "COGS")
          )
        );

        if (cogsQuery.empty) {
          // Calculate estimated COGS
          let estimatedCOGS = 0;
          if (Array.isArray(inv.items)) {
            inv.items.forEach(item => {
              const product = productMap[item.product_id || item.productId];
              if (product) {
                const costPrice = Number(product.purchasedAmount) || 0;
                const qty = Number(item.quantity) || 0;
                estimatedCOGS += (costPrice * qty);
              }
            });
          }

          if (estimatedCOGS > 0) {
            await addDoc(collection(db, "ledger"), {
              type: "COGS",
              description: `Cost of Goods - Invoice ${inv.invoice_number}`,
              amount: estimatedCOGS,
              referenceId: invDoc.id,
              date: inv.invoice_date,
              createdAt: serverTimestamp(),
            });
            fixedCount++;
          }
        }

        // 3. Check/Fix Income (if paid)
        if (inv.status === "paid") {
          const incomeQuery = await getDocs(
            query(
              collection(db, "income"),
              where("reference_number", "==", inv.invoice_number)
            )
          );
          if (incomeQuery.empty) {
            await addDoc(collection(db, "income"), {
              source: "Sales Revenue",
              description: `Payment from ${inv.customer_name}`,
              amount: Number(inv.total_amount) || 0,
              income_date: inv.invoice_date,
              payment_method: inv.payment_method || "Cash",
              reference_number: inv.invoice_number,
              status: "received",
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            fixedCount++;
          }
        }
      }

      if (fixedCount > 0) {
        toast.success(`Synced financials. Created ${fixedCount} missing records.`);
      } else {
        toast.info("Financial records are already up to date.");
      }
    } catch (error) {
      console.error("Sync failed:", error);
      toast.error("Failed to sync financials.");
    } finally {
      setSyncing(false);
    }
  };

  // ---- Date filtering + Calculations ----
  const filteredData = useMemo(() => {
    const now = new Date();
    let start;
    let end = endOfDay(now);

    switch (filterType) {
      case "7":
        start = startOfDay(subDays(now, 7));
        break;
      case "14":
        start = startOfDay(subDays(now, 14));
        break;
      case "30":
        start = startOfDay(subDays(now, 30));
        break;
      case "thisMonth":
        start = startOfMonth(now);
        end = endOfMonth(now);
        break;
      case "lastMonth":
        const last = subMonths(now, 1);
        start = startOfMonth(last);
        end = endOfMonth(last);
        break;
      case "custom":
        if (customStart && customEnd) {
          start = startOfDay(new Date(customStart));
          end = endOfDay(new Date(customEnd));
        } else {
          start = startOfDay(subDays(now, 30));
        }
        break;
      default:
        start = startOfDay(subDays(now, 365));
        break;
    }

    const pickDate = (item, key) => {
      const val = item[key] || item.created_at || item.createdAt || item.date;
      if (!val) return null;
      return val.toDate ? val.toDate() : new Date(val);
    };

    const filterByDate = (items, key) =>
      items.filter((item) => {
        const d = pickDate(item, key);
        return d && isValid(d) && isWithinInterval(d, { start, end });
      });

    const ledger = filterByDate(rawLedger, "date");
    const expenses = filterByDate(rawExpenses, "expense_date");
    const salaries = filterByDate(rawSalaries, "payment_date").filter(
      (s) => s.status === "paid"
    );
    const invoices = filterByDate(rawInvoices, "invoice_date");

    const revenue = ledger
      .filter((l) => l.type === "Revenue")
      .reduce((sum, l) => sum + (Number(l.amount) || 0), 0);

    const cogs = ledger
      .filter((l) => l.type === "COGS")
      .reduce((sum, l) => sum + (Number(l.amount) || 0), 0);

    const expenseTotal = expenses.reduce(
      (sum, e) => sum + (Number(e.amount) || 0),
      0
    );
    const salaryTotal = salaries.reduce(
      (sum, s) => sum + (Number(s.net_salary) || 0),
      0
    );

    const grossProfit = revenue - cogs;
    const operatingExpenses = expenseTotal + salaryTotal;

    // User Request: Net Profit = (Sold Qty * Selling Price) - (Sold Qty * Purchase Price)
    // This is equivalent to Revenue - COGS (Gross Profit).
    // We are excluding operating expenses from this calculation as per request.
    const netProfit = revenue - cogs;

    const profitMargin =
      revenue > 0 ? parseFloat(((netProfit / revenue) * 100).toFixed(1)) : 0;

    const totalPayables = rawVendors.reduce(
      (sum, v) => sum + (Number(v.payableAmount) || 0),
      0
    );

    // Calculate Total Discounted Value
    const totalDiscount = invoices.reduce((sum, inv) => sum + (Number(inv.discounted_value) || 0), 0);

    // invoice stats (Total Counts from rawInvoices)
    const totalInvoices = rawInvoices.length;
    const paidInvoices = rawInvoices.filter((i) => i.status === "paid").length;
    const pendingInvoices = rawInvoices.filter(
      (i) => i.status === "pending" || i.status === "partially_paid"
    ).length;
    const overdueInvoices = rawInvoices.filter(
      (i) => i.status === "overdue"
    ).length;
    const draftInvoices = rawInvoices.filter(
      (i) => i.status === "draft"
    ).length;

    return {
      revenue,
      cogs,
      expenseTotal,
      salaryTotal,
      grossProfit,
      operatingExpenses,
      netProfit,
      profitMargin,
      totalPayables,
      totalDiscount,
      invoiceStats: {
        totalInvoices,
        paidInvoices,
        pendingInvoices,
        overdueInvoices,
        draftInvoices,
        pendingValue: rawInvoices
          .filter(i => i.status === 'pending' || i.status === 'partially_paid')
          .reduce((sum, i) => {
            const total = Number(i.total_amount) || 0;
            const paid = Number(i.amount_paid) || 0;
            return sum + (total - paid);
          }, 0),
        overdueValue: rawInvoices
          .filter(i => i.status === 'overdue')
          .reduce((sum, i) => {
            const total = Number(i.total_amount) || 0;
            const paid = Number(i.amount_paid) || 0;
            return sum + (total - paid);
          }, 0),
      },
    };
  }, [
    rawLedger,
    rawExpenses,
    rawSalaries,
    rawVendors,
    rawInvoices,
    filterType,
    customStart,
    customEnd,
  ]);

  const formatCurrency = (amt) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amt || 0);

  // ---- Charts ----
  const barChartData = {
    labels: ["Revenue", "COGS", "Op. Expenses", "Net Profit"],
    datasets: [
      {
        label: "Total (₹)",
        data: [
          filteredData.revenue,
          filteredData.cogs,
          filteredData.operatingExpenses,
          filteredData.netProfit,
        ],
        backgroundColor: [
          "rgba(59, 130, 246, 0.85)", // Revenue
          "rgba(249, 115, 22, 0.85)", // COGS
          "rgba(239, 68, 68, 0.85)", // OpExp
          "rgba(34, 197, 94, 0.85)", // Profit
        ],
        borderRadius: 6,
      },
    ],
  };

  const doughnutData = {
    labels: ["Net Profit", "COGS", "Op. Expenses"],
    datasets: [
      {
        data: [
          Math.max(0, filteredData.netProfit),
          filteredData.cogs,
          filteredData.operatingExpenses,
        ],
        backgroundColor: ["rgba(59, 130, 246, 0.85)", "#f97316", "#ef4444"],
        borderWidth: 0,
      },
    ],
  };

  // ---- Render ----
  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Analytics</h1>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            <CalendarIcon className="w-3 h-3" />
            Overview based on selected period
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            onClick={handleSyncFinancials}
            disabled={syncing}
            className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 px-3 py-2"
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${syncing ? "animate-spin" : ""}`}
            />
            {syncing ? "Syncing..." : "Sync Financials"}
          </Button>

          <div className="w-40">
            <Select
              value={filterType}
              onChange={setFilterType}
              options={[
                { value: "7", label: "Last 7 Days" },
                { value: "14", label: "Last 14 Days" },
                { value: "30", label: "Last 30 Days" },
                { value: "thisMonth", label: "This Month" },
                { value: "lastMonth", label: "Last Month" },
                { value: "custom", label: "Custom Range" },
              ]}
            />
          </div>

          {filterType === "custom" && (
            <div className="flex items-center gap-2">
              <DateInput value={customStart} onChange={setCustomStart} />
              <span className="text-gray-400">-</span>
              <DateInput value={customEnd} onChange={setCustomEnd} />
            </div>
          )}
        </div>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Revenue"
          value={formatCurrency(filteredData.revenue)}
          icon={TrendingUp}
          accent="purple"
          subtitle="Total sales for selected period"
        />
        <StatCard
          title="Operating Expenses"
          value={formatCurrency(filteredData.operatingExpenses)}
          icon={ArrowDownRight}
          accent="red"
          subtitle="Expenses + Salaries"
        />
        <StatCard
          title="Net Profit"
          value={formatCurrency(filteredData.netProfit)}
          icon={DollarSign}
          accent="green"
          negative={filteredData.netProfit < 0}
          subtitle={`COGS: ${formatCurrency(filteredData.cogs)}`}
        />
        <StatCard
          title="Total Discounted Value"
          value={formatCurrency(filteredData.totalDiscount)}
          icon={Package}
          accent="orange"
          subtitle="Total discounts given"
        />
      </div>

      {/* Charts + Invoices Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Financial Breakdown
              </h3>
              <p className="text-sm text-gray-500">
                Revenue, COGS, Operating Expenses & Net Profit
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <Bar
              data={barChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { beginAtZero: true, grid: { color: "#f3f4f6" } },
                  x: { grid: { display: false } },
                },
              }}
            />
          </div>
        </Card>

        {/* Doughnut + Invoice Summary */}
        <div className="space-y-4">
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Profit Distribution
              </h3>
              <p className="text-sm text-gray-500">
                Net Profit vs COGS & Operating Expenses
              </p>
            </div>
            <div className="h-64 flex justify-center items-center relative">
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: "70%",
                  plugins: { legend: { position: "bottom" } },
                }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs text-gray-400 font-medium">MARGIN</span>
                <span className="text-2xl font-bold text-blue-600">
                  {filteredData.revenue > 0
                    ? ((filteredData.netProfit / filteredData.revenue) * 100).toFixed(1)
                    : 0}
                  %
                </span>
              </div>
            </div>
          </Card>

          {/* Invoice Overview */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-500" />
                <h3 className="text-sm font-semibold text-gray-800">
                  Invoices Overview
                </h3>
              </div>
              <span className="text-xs text-gray-400">
                Total: {filteredData.invoiceStats.totalInvoices}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <div>
                  <p className="font-semibold text-gray-700">Paid</p>
                  <p className="text-gray-500">
                    {filteredData.invoiceStats.paidInvoices}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                <div>
                  <p className="font-semibold text-gray-700">Pending</p>
                  <p className="text-gray-500">
                    {filteredData.invoiceStats.pendingInvoices}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" />
                <div>
                  <p className="font-semibold text-gray-700">Overdue</p>
                  <p className="text-gray-500">
                    {filteredData.invoiceStats.overdueInvoices}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="font-semibold text-gray-700">Draft</p>
                  <p className="text-gray-500">
                    {filteredData.invoiceStats.draftInvoices}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {
        loading && (
          <p className="text-xs text-gray-400 text-center">
            Loading financial data…
          </p>
        )
      }
    </div >
  );
}
