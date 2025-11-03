import React, { useState } from "react";
import { Plus, Edit, Trash2, X } from "lucide-react";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    product: "",
    amount: "",
    status: "Paid",
    date: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setCustomers([...customers, form]);
    setForm({
      name: "",
      phone: "",
      address: "",
      product: "",
      amount: "",
      status: "Paid",
      date: "",
    });
    setShowForm(false);
  };

  const handleDelete = (index) => {
    setCustomers(customers.filter((_, i) => i !== index));
  };

  return (
    <div className="p-6 text-gray-800">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Customer Management</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus size={18} /> Add Customer
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-gray-700 uppercase">
            <tr>
              <th className="py-3 px-4 text-left">Name</th>
              <th className="py-3 px-4 text-left">Phone</th>
              <th className="py-3 px-4 text-left">Product</th>
              <th className="py-3 px-4 text-left">Amount</th>
              <th className="py-3 px-4 text-left">Status</th>
              <th className="py-3 px-4 text-left">Date</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-6 text-gray-500">
                  No customers added yet.
                </td>
              </tr>
            ) : (
              customers.map((c, i) => (
                <tr key={i} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{c.name}</td>
                  <td className="py-3 px-4">{c.phone}</td>
                  <td className="py-3 px-4">{c.product}</td>
                  <td className="py-3 px-4">₹{c.amount}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded text-white text-xs font-semibold
      ${
        c.status === "Paid"
          ? "bg-green-600"
          : c.status === "Pending"
          ? "bg-orange-500"
          : "bg-red-600"
      }`}
                    >
                      {c.status}
                    </span>
                  </td>

                  <td className="py-3 px-4">{c.date}</td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleDelete(i)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Form Popup */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-lg shadow-lg relative">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-semibold mb-4">Add New Customer</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                name="name"
                placeholder="Name"
                value={form.name}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
              <input
                name="phone"
                placeholder="Phone"
                value={form.phone}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
              <input
                name="address"
                placeholder="Address"
                value={form.address}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
              <input
                name="product"
                placeholder="Product"
                value={form.product}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
              <input
                name="amount"
                placeholder="Amount"
                type="number"
                value={form.amount}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              >
                <option>Paid</option>
                <option>Pending</option>
                <option>Not Paid</option>
              </select>
              <input
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
                className="border p-2 rounded w-full"
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg w-full"
              >
                Save Customer
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
