import { useEffect, useState } from "react";
import { getCustomers, addCustomer, deleteCustomer } from "/src/firebase/customers";
import { formatDate } from "/src/utils/dateUtils";
import Table from "../components/Table";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [newCustomer, setNewCustomer] = useState({ name: "", phone: "", city: "" });

  useEffect(() => {
    async function fetchCustomers() {
      const list = await getCustomers();
      setCustomers(list);
    }
    fetchCustomers();
  }, []);

  async function handleAdd() {
    if (!newCustomer.name || !newCustomer.phone) return alert("Enter all details");
    await addCustomer(newCustomer);
    setNewCustomer({ name: "", phone: "", city: "" });
    const list = await getCustomers();
    setCustomers(list);
  }

  async function handleDelete(id) {
    if (window.confirm("Delete this customer?")) {
      await deleteCustomer(id);
      setCustomers(customers.filter((c) => c.id !== id));
    }
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Customers</h1>

      <div className="bg-white rounded-2xl p-4 shadow mb-6">
        <h2 className="text-lg font-semibold mb-3">Add New Customer</h2>
        <div className="flex flex-wrap gap-3">
          <input
            className="border px-3 py-2 rounded-lg flex-1"
            placeholder="Name"
            value={newCustomer.name}
            onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
          />
          <input
            className="border px-3 py-2 rounded-lg flex-1"
            placeholder="Phone"
            value={newCustomer.phone}
            onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
          />
          <input
            className="border px-3 py-2 rounded-lg flex-1"
            placeholder="City"
            value={newCustomer.city}
            onChange={(e) => setNewCustomer({ ...newCustomer, city: e.target.value })}
          />
          <button
            className="bg-black text-white px-4 py-2 rounded-lg"
            onClick={handleAdd}
          >
            Add
          </button>
        </div>
      </div>

      <Table
        headers={["Name", "Phone", "City", "Created At", "Actions"]}
        rows={customers.map((c) => [
          c.name,
          c.phone,
          c.city,
          formatDate(c.createdAt?.toDate?.() || new Date()),
          <button
            onClick={() => handleDelete(c.id)}
            className="text-red-600 hover:underline"
          >
            Delete
          </button>,
        ])}
      />
    </div>
  );
}
