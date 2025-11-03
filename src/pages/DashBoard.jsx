import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "/src/firebase/config";

import { Line } from "react-chartjs-2";
import { Chart as ChartJS, LineElement, CategoryScale, LinearScale, PointElement, Title } from "chart.js";
import Card from "../components/Card";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Title);

export default function DashBoard() {
  const [customers, setCustomers] = useState(0);
  const [sales, setSales] = useState(0);
  const [salary, setSalary] = useState(0);

  useEffect(() => {
    async function fetchStats() {
      const custSnap = await getDocs(collection(db, "customers"));
      const invSnap = await getDocs(collection(db, "invoices"));
      const salSnap = await getDocs(collection(db, "salaries"));

      setCustomers(custSnap.size);
      setSales(invSnap.docs.reduce((sum, d) => sum + (d.data().grandTotal || 0), 0));
      setSalary(salSnap.docs.reduce((sum, d) => sum + (d.data().amount || 0), 0));
    }
    fetchStats();
  }, []);

  const chartData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    datasets: [
      {
        label: "Daily Sales (₹)",
        data: [500, 800, 650, 1000, 720, 950],
        borderColor: "#2563eb",
        backgroundColor: "rgba(37,99,235,0.2)",
        tension: 0.3,
      },
    ],
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card title="Total Customers" value={customers} />
        <Card title="Total Sales" value={`₹${sales.toLocaleString()}`} />
        <Card title="Salary Paid" value={`₹${salary.toLocaleString()}`} />
      </div>

      <div className="bg-white p-4 rounded-2xl shadow">
        <h2 className="text-lg font-semibold mb-2">Weekly Sales Chart</h2>
        <Line data={chartData} />
      </div>
    </div>
  );
}
