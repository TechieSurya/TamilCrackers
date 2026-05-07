// src/components/CustomerModal.jsx
import { useState } from "react";
import { addCustomer } from "../firebase/customers";

export default function CustomerModal({ onClose, refresh, onSuccess, initialName }) {
  const [data, setData] = useState({
    name: initialName || "",
    company: "",
    email: "",
    phone: "",
    status: "Active",
    tags: [],
  });
  const [tagInput, setTagInput] = useState("");

  async function handleAdd() {
    if (!data.name) return alert("Customer name required");
    try {
      const docRef = await addCustomer({ ...data, createdAt: new Date() });
      if (refresh) await refresh();
      if (onSuccess) onSuccess({ id: docRef.id, ...data });
      onClose();
    } catch (error) {
      console.error("Error adding customer:", error);
      alert("Failed to add customer");
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-[500px] p-6 shadow-xl">
        <h2 className="text-lg font-semibold mb-4">Add New Customer</h2>
        <div className="space-y-3">
          <input
            placeholder="Customer Name *"
            className="w-full border px-3 py-2 rounded-lg"
            value={data.name}
            onChange={(e) => setData({ ...data, name: e.target.value })}
          />
          <input
            placeholder="Company"
            className="w-full border px-3 py-2 rounded-lg"
            value={data.company}
            onChange={(e) => setData({ ...data, company: e.target.value })}
          />
          <input
            placeholder="Email"
            className="w-full border px-3 py-2 rounded-lg"
            value={data.email}
            onChange={(e) => setData({ ...data, email: e.target.value })}
          />
          <input
            placeholder="Phone"
            className="w-full border px-3 py-2 rounded-lg"
            value={data.phone}
            onChange={(e) => setData({ ...data, phone: e.target.value })}
          />
          <select
            className="w-full border px-3 py-2 rounded-lg"
            value={data.status}
            onChange={(e) => setData({ ...data, status: e.target.value })}
          >
            <option>Active</option>
            <option>Inactive</option>
            <option>At Risk</option>
          </select>

          <div className="flex gap-2">
            <input
              placeholder="Add a tag"
              value={tagInput}
              className="border px-3 py-2 rounded-lg flex-1"
              onChange={(e) => setTagInput(e.target.value)}
            />
            <button
              onClick={() => {
                if (tagInput) {
                  setData({ ...data, tags: [...data.tags, tagInput] });
                  setTagInput("");
                }
              }}
              className="bg-gray-200 px-3 py-2 rounded-lg"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.tags.map((tag, i) => (
              <span key={i} className="bg-blue-100 text-blue-700 text-sm px-2 py-1 rounded-full">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="border px-4 py-2 rounded-lg">Cancel</button>
          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg"
          >
            Add Customer
          </button>
        </div>
      </div>
    </div>
  );
}
