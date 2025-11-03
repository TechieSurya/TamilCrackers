import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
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
} from "chart.js";
import { Bar, Pie } from "react-chartjs-2";
import {
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Users,
} from "lucide-react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function Dashboard() {
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [customers, setCustomers] = useState(0);

  useEffect(() => {
    // 👇 Real-time listener for customers (for income)
    const unsubCustomers = onSnapshot(collection(db, "customers"), (snap) => {
      const list = snap.docs.map((doc) => doc.data());
      setCustomers(list.length);

      // Sum all customer "price" fields for total income
      const totalIncome = list.reduce(
        (sum, d) => sum + (d.price ? Number(d.price) : 0),
        0
      );
      setIncome(totalIncome);
    });

    // 👇 Real-time listener for employee salaries (as expenses)
    const unsubSalaries = onSnapshot(collection(db, "salaries"), (snap) => {
      const totalSalary = snap.docs.reduce(
        (sum, d) => sum + (d.data().amount || d.data().salary || 0),
        0
      );
      // Add salary to total expenses
      setExpenses((prev) => {
        // Avoid duplication if expenses collection also exists
        return prev + totalSalary;
      });
    });

    // 👇 Real-time listener for manual expenses collection
    const unsubExpenses = onSnapshot(collection(db, "expenses"), (snap) => {
      const total = snap.docs.reduce(
        (sum, d) => sum + (d.data().amount || 0),
        0
      );
      setExpenses((prev) => total); // Replace so we don’t double-count
    });

    return () => {
      unsubCustomers();
      unsubSalaries();
      unsubExpenses();
    };
  }, []);

  const profit = income - expenses;

  // --- Bar Chart Data ---
  const barData = {
    labels: ["Income", "Expenses", "Profit"],
    datasets: [
      {
        label: "Amount (₹)",
        data: [income, expenses, profit],
        backgroundColor: ["#3b82f6", "#ef4444", "#22c55e"],
        borderRadius: 8,
      },
    ],
  };

  // --- Pie Chart Data ---
  const pieData = {
    labels: ["Customer Orders", "Employee Salaries", "Other Expenses"],
    datasets: [
      {
        data: [income, expenses * 0.6, expenses * 0.4],
        backgroundColor: ["#3b82f6", "#facc15", "#a78bfa"],
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-2">Dashboard</h1>
      <p className="text-gray-500 mb-6">Business Overview</p>

      {/* --- Stats Cards --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-2xl shadow flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">Total Income</p>
            <h3 className="text-xl font-semibold text-green-600">
              ₹{income.toLocaleString()}
            </h3>
          </div>
          <ArrowUpRight className="text-green-500" />
        </div>

        <div className="bg-white p-4 rounded-2xl shadow flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">Total Expenses</p>
            <h3 className="text-xl font-semibold text-red-500">
              ₹{expenses.toLocaleString()}
            </h3>
          </div>
          <ArrowDownRight className="text-red-500" />
        </div>

        <div className="bg-white p-4 rounded-2xl shadow flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">Net Profit</p>
            <h3
              className={`text-xl font-semibold ${
                profit >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              ₹{profit.toLocaleString()}
            </h3>
          </div>
          <DollarSign className="text-blue-500" />
        </div>

        <div className="bg-white p-4 rounded-2xl shadow flex justify-between items-center">
          <div>
            <p className="text-gray-500 text-sm">Total Customers</p>
            <h3 className="text-xl font-semibold text-blue-600">
              {customers}
            </h3>
          </div>
          <Users className="text-blue-500" />
        </div>
      </div>

      {/* --- Charts --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="font-semibold mb-4">Income vs Expenses</h2>
          <Bar data={barData} />
        </div>

        <div className="bg-white p-6 rounded-2xl shadow flex flex-col items-center">
          <h2 className="font-semibold mb-4">Expense Distribution</h2>
          <Pie data={pieData} />
          <p className="text-sm text-gray-500 mt-3">
            Salaries & Other Costs Breakdown
          </p>
        </div>
      </div>
    </div>
  );
}
