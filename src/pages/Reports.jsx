import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "/src/firebase/config";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from "chart.js";
import { formatMoney } from "/src/utils/formatMoney";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Reports() {
  const [salesByMonth, setSalesByMonth] = useState({});
  const [salaryByMonth, setSalaryByMonth] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReports() {
      const invoiceSnap = await getDocs(collection(db, "invoices"));
      const salarySnap = await getDocs(collection(db, "salaries"));

      const sales = {};
      invoiceSnap.forEach((doc) => {
        const data = doc.data();
        const date = data.invoiceDate?.toDate?.() || new Date();
        const month = date.toLocaleString("default", { month: "short", year: "numeric" });
        sales[month] = (sales[month] || 0) + (data.grandTotal || 0);
      });

      const salary = {};
      salarySnap.forEach((doc) => {
        const data = doc.data();
        const date = data.paidDate?.toDate?.() || new Date();
        const month = date.toLocaleString("default", { month: "short", year: "numeric" });
        salary[month] = (salary[month] || 0) + (data.amount || 0);
      });

      setSalesByMonth(sales);
      setSalaryByMonth(salary);
      setLoading(false);
    }
    fetchReports();
  }, []);

  if (loading) return <div className="p-6">Loading reports...</div>;

  // Get all months (combined from both collections)
  const allMonths = Array.from(new Set([...Object.keys(salesByMonth), ...Object.keys(salaryByMonth)])).sort();

  const data = {
    labels: allMonths,
    datasets: [
      {
        label: "Total Sales (₹)",
        data: allMonths.map((m) => salesByMonth[m] || 0),
        backgroundColor: "rgba(37,99,235,0.6)",
      },
      {
        label: "Salary Paid (₹)",
        data: allMonths.map((m) => salaryByMonth[m] || 0),
        backgroundColor: "rgba(234,179,8,0.6)",
      },
    ],
  };

  const totalSales = Object.values(salesByMonth).reduce((a, b) => a + b, 0);
  const totalSalary = Object.values(salaryByMonth).reduce((a, b) => a + b, 0);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Monthly Reports</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-4 rounded-xl shadow">
          <h3 className="text-sm text-gray-500">Total Sales</h3>
          <p className="text-2xl font-bold">{formatMoney(totalSales)}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow">
          <h3 className="text-sm text-gray-500">Total Salary Paid</h3>
          <p className="text-2xl font-bold">{formatMoney(totalSalary)}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow">
        <h2 className="text-lg font-semibold mb-2">Sales vs Salary by Month</h2>
        <Bar data={data} />
      </div>
    </div>
  );
}
