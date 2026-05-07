import { useEffect, useState } from "react";
import { getEmployees, addEmployee, deleteEmployee } from "/src/firebase/employees";
import { paySalary } from "/src/firebase/salaries";
import Table from "/src/components/Table";
import { formatDate } from "/src/utils/formatDate";
import { formatMoney } from "/src/utils/formatMoney";

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [newEmp, setNewEmp] = useState({
    name: "",
    phone: "",
    role: "",
    salary: "",
    payment: "Pending", // ✅ Default payment status
  });

  useEffect(() => {
    async function fetchEmployees() {
      const list = await getEmployees();
      setEmployees(list);
    }
    fetchEmployees();
  }, []);

  async function handleAdd() {
    if (!newEmp.name || !newEmp.salary) return alert("Enter all fields");
    await addEmployee({ ...newEmp, joinedDate: new Date() });
    setNewEmp({ name: "", phone: "", role: "", salary: "", payment: "Pending" });
    const list = await getEmployees();
    setEmployees(list);
  }

  async function handlePay(emp) {
    const confirmPay = window.confirm(`Pay salary ₹${emp.salary} to ${emp.name}?`);
    if (!confirmPay) return;
    await paySalary(emp.id, Number(emp.salary), new Date().toISOString().slice(0, 7));
    alert("Salary paid successfully!");
  }

  async function handleDelete(id) {
    if (window.confirm("Delete this employee?")) {
      await deleteEmployee(id);
      setEmployees(employees.filter((e) => e.id !== id));
    }
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Employees</h1>

      {/* ---------- Add Employee Form ---------- */}
      <div className="bg-white p-4 rounded-2xl shadow mb-6">
        <h2 className="text-lg font-semibold mb-3">Add Employee</h2>
        <div className="flex flex-wrap gap-3">
          <input
            className="border p-2 rounded-lg flex-1"
            placeholder="Name"
            value={newEmp.name}
            onChange={(e) => setNewEmp({ ...newEmp, name: e.target.value })}
          />
          <input
            className="border p-2 rounded-lg flex-1"
            placeholder="Phone"
            value={newEmp.phone}
            onChange={(e) => setNewEmp({ ...newEmp, phone: e.target.value })}
          />
          <input
            className="border p-2 rounded-lg flex-1"
            placeholder="Role"
            value={newEmp.role}
            onChange={(e) => setNewEmp({ ...newEmp, role: e.target.value })}
          />
          <input
            type="number"
            className="border p-2 rounded-lg flex-1"
            placeholder="Salary (₹)"
            value={newEmp.salary}
            onChange={(e) => setNewEmp({ ...newEmp, salary: e.target.value })}
          />
          {/* ✅ Payment Dropdown */}
          <select
            className="border p-2 rounded-lg flex-1"
            value={newEmp.payment}
            onChange={(e) => setNewEmp({ ...newEmp, payment: e.target.value })}
          >
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
          </select>
          <button
            className="bg-black text-white px-4 py-2 rounded-lg"
            onClick={handleAdd}
          >
            Add
          </button>
        </div>
      </div>

      {/* ---------- Employee Table ---------- */}
      <Table
        headers={["Name", "Role", "Salary", "Payment", "Joined", "Actions"]}
        rows={employees.map((e) => [
          e.name,
          e.role || "-",
          formatMoney(e.salary),
          <span
            className={`${
              e.payment === "Paid" ? "text-green-600 font-semibold" : "text-yellow-600 font-semibold"
            }`}
          >
            {e.payment || "Pending"}
          </span>,
          formatDate(e.joinedDate?.toDate?.() || new Date()),
          <div className="flex gap-2">
            
            <button
              onClick={() => handleDelete(e.id)}
              className="text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>,
        ])}
      />
    </div>
  );
}
