// src/components/SearchBar.jsx
import { useState } from "react";

export default function SearchBar({ setCustomers, customers }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  function filterList() {
    let filtered = customers;
    if (search) {
      filtered = filtered.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.phone.includes(search) ||
          (c.company && c.company.toLowerCase().includes(search.toLowerCase()))
      );
    }
    if (statusFilter !== "All") {
      filtered = filtered.filter((c) => c.status === statusFilter);
    }
    setCustomers(filtered);
  }

  return (
    <div className="flex flex-wrap gap-3 mb-4 items-center">
      <input
        className="border px-4 py-2 rounded-lg flex-1 min-w-[300px]"
        placeholder="Search customers by name, contact, or company..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {["All", "Active", "Inactive", "At Risk"].map((s) => (
        <button
          key={s}
          onClick={() => {
            setStatusFilter(s);
            filterList();
          }}
          className={`px-3 py-2 rounded-lg ${
            statusFilter === s ? "bg-blue-600 text-white" : "bg-gray-100"
          }`}
        >
          {s}
        </button>
      ))}
      <button
        onClick={filterList}
        className="border px-4 py-2 rounded-lg hover:bg-gray-100"
      >
        Apply Filter
      </button>
    </div>
  );
}
