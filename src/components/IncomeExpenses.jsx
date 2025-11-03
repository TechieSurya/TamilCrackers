import React, { useState } from "react";
import { Plus, X, Trash2 } from "lucide-react";

const IncomeExpenses = () => {
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    type: "Expense",
    category: "",
    description: "",
    amount: "",
    date: "",
  });

  // ✅ Filter States
  const [filterType, setFilterType] = useState("All");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterFromDate, setFilterFromDate] = useState("");
  const [filterToDate, setFilterToDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setTransactions([...transactions, form]);
    setForm({
      name: "",
      type: "Expense",
      category: "",
      description: "",
      amount: "",
      date: "",
    });
    setShowForm(false);
  };

  const handleDelete = (index) =>
    setTransactions(transactions.filter((_, i) => i !== index));

  // ✅ Apply Filters + Search
  const filteredTransactions = transactions.filter((t) => {
    const matchType = filterType === "All" || t.type === filterType;
    const matchCategory = !filterCategory || t.category === filterCategory;
    const matchFrom = !filterFromDate || new Date(t.date) >= new Date(filterFromDate);
    const matchTo = !filterToDate || new Date(t.date) <= new Date(filterToDate);

    const matchSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());

    return matchType && matchCategory && matchFrom && matchTo && matchSearch;
  });

  const totalIncome = filteredTransactions
    .filter((t) => t.type === "Income")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const totalExpense = filteredTransactions
    .filter((t) => t.type === "Expense")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  return (
    <div className="p-6 text-gray-800">

      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Income & Expenses</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus size={18} /> Add Transaction
        </button>
      </div>

      {/* ✅ Filters + Search */}
      <div className="bg-white p-4 rounded-lg shadow mb-6 flex gap-4 flex-wrap">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="All">All</option>
          <option value="Income">Income</option>
          <option value="Expense">Expense</option>
        </select>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="border p-2 rounded"
        >
          <option value="">All Categories</option>
          <option value="Salary">Salary</option>
          <option value="Transport">Transport</option>
          <option value="Shop Rent">Shop Rent</option>
          <option value="Electricity Bill">Electricity Bill</option>
          <option value="Purchase Stock">Purchase Stock</option>
          <option value="Other">Other</option>
        </select>

        <input type="date" value={filterFromDate} onChange={(e) => setFilterFromDate(e.target.value)} className="border p-2 rounded" />
        <input type="date" value={filterToDate} onChange={(e) => setFilterToDate(e.target.value)} className="border p-2 rounded" />

        {/* ✅ Search Bar Added */}
        <input
          type="text"
          placeholder="Search Name / Description / Category..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border p-2 rounded flex-grow"
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="bg-green-100 p-4 rounded-lg shadow">
          <h2 className="text-green-700 font-medium">Total Income</h2>
          <p className="text-2xl font-bold text-green-700 mt-1">₹{totalIncome}</p>
        </div>
        <div className="bg-red-100 p-4 rounded-lg shadow">
          <h2 className="text-red-700 font-medium">Total Expense</h2>
          <p className="text-2xl font-bold text-red-700 mt-1">₹{totalExpense}</p>
        </div>
        <div className="bg-blue-100 p-4 rounded-lg shadow">
          <h2 className="text-blue-700 font-medium">Net Profit</h2>
          <p className="text-2xl font-bold text-blue-700 mt-1">₹{totalIncome - totalExpense}</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-gray-700 uppercase">
            <tr>
              <th className="py-3 px-4 text-left">Name</th>
              <th className="py-3 px-4 text-left">Type</th>
              <th className="py-3 px-4 text-left">Category</th>
              <th className="py-3 px-4 text-left">Description</th>
              <th className="py-3 px-4 text-left">Amount</th>
              <th className="py-3 px-4 text-left">Date</th>
              <th className="py-3 px-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-6 text-gray-500">
                  No matching data found.
                </td>
              </tr>
            ) : (
              filteredTransactions.map((t, i) => (
                <tr key={i} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{t.name}</td>
                  <td className="py-3 px-4">{t.type}</td>
                  <td className="py-3 px-4">{t.category}</td>
                  <td className="py-3 px-4">{t.description}</td>
                  <td className="py-3 px-4">₹{t.amount}</td>
                  <td className="py-3 px-4">{t.date}</td>
                  <td className="py-3 px-4 text-center">
                    <button onClick={() => handleDelete(i)} className="text-red-500 hover:text-red-700">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Popup Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-lg shadow-lg relative">
            <button onClick={() => setShowForm(false)} className="absolute top-3 right-3 text-gray-500 hover:text-gray-700">
              <X size={20} />
            </button>

            <h2 className="text-xl font-semibold mb-4">Add Transaction</h2>
            <form onSubmit={handleSubmit} className="space-y-3">

              <input name="name" placeholder="Name" value={form.name} onChange={handleChange} className="border p-2 rounded w-full" />

              <select name="type" value={form.type} onChange={handleChange} className="border p-2 rounded w-full">
                <option>Income</option>
                <option>Expense</option>
              </select>

              <select name="category" value={form.category} onChange={handleChange} className="border p-2 rounded w-full">
                <option value="">Select Category</option>
                <option value="Salary">Salary</option>
                <option value="Transport">Transport</option>
                <option value="Shop Rent">Shop Rent</option>
                <option value="Electricity Bill">Electricity Bill</option>
                <option value="Purchase Stock">Purchase Stock</option>
                <option value="Other">Other</option>
              </select>

              <input name="description" placeholder="Description" value={form.description} onChange={handleChange} className="border p-2 rounded w/full" />
              <input name="amount" type="number" placeholder="Amount" value={form.amount} onChange={handleChange} className="border p-2 rounded w/full" />
              <input name="date" type="date" value={form.date} onChange={handleChange} className="border p-2 rounded w/full" />

              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg w-full">
                Save
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default IncomeExpenses;
