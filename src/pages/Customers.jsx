import { useState, useEffect } from "react";
import CustomerCard from "../components/CustomerCard";
import CustomerTable from "../components/CustomerTable";
import CustomerModal from "../components/CustomerModal";
import SearchBar from "../components/SearchBar";
import { getCustomers } from "../firebase/customers";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [openModal, setOpenModal] = useState(false);

  useEffect(() => {
    async function fetchData() {
      const list = await getCustomers();
      setCustomers(list);
    }
    fetchData();
  }, []);

  const total = customers.length;
  const active = customers.filter(c => c.status === "Active").length;
  const inactive = customers.filter(c => c.status === "Inactive").length;
  const risk = customers.filter(c => c.status === "At Risk").length;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Customer Management</h1>
          <p className="text-gray-600">
            Manage customer relationships and track business growth
          </p>
        </div>
        <div className="flex gap-3">
          <button className="border px-4 py-2 rounded-lg hover:bg-gray-100">
            Export Data
          </button>
          <button
            onClick={() => setOpenModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            + Add Customer
          </button>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <CustomerCard label="Total Customers" value={total} icon="👥" />
        <CustomerCard label="Active" value={active} icon="⭐" color="green" />
        <CustomerCard label="Inactive" value={inactive} icon="🕓" color="yellow" />
        <CustomerCard label="At Risk" value={risk} icon="⚠️" color="red" />
      </div>

      {/* Search and Filters */}
      <SearchBar setCustomers={setCustomers} customers={customers} />

      {/* Table */}
      <CustomerTable customers={customers} setCustomers={setCustomers} />

      {/* Add/Edit Modal */}
      {openModal && (
        <CustomerModal
          onClose={() => setOpenModal(false)}
          refresh={() => getCustomers().then(setCustomers)}
        />
      )}
    </div>
  );
}
