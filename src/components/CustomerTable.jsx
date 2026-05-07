// src/components/CustomerTable.jsx
import { formatDate } from "/src/utils/formatDate";
import StatusBadge from "./StatusBadge";
import { deleteCustomer } from "../firebase/customers";

export default function CustomerTable({ customers, setCustomers }) {
  async function handleDelete(id) {
    if (window.confirm("Delete this customer?")) {
      await deleteCustomer(id);
      setCustomers(customers.filter((c) => c.id !== id));
    }
  }

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      <table className="w-full border-collapse">
        <thead>
          <tr className="text-left text-gray-600 border-b">
            <th className="p-3">Name</th>
            <th className="p-3">Company</th>
            <th className="p-3">Email</th>
            <th className="p-3">Phone</th>
            <th className="p-3">Status</th>
            <th className="p-3">Added On</th>
            <th className="p-3">Actions</th>
          </tr>
        </thead>
        <tbody>
          {customers.length === 0 ? (
            <tr>
              <td colSpan="7" className="text-center text-gray-500 p-6">
                No customers yet. Add your first customer!
              </td>
            </tr>
          ) : (
            customers.map((c) => (
              <tr key={c.id} className="border-b hover:bg-gray-50">
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3">{c.company || "-"}</td>
                <td className="p-3">{c.email || "-"}</td>
                <td className="p-3">{c.phone}</td>
                <td className="p-3">
                  <StatusBadge status={c.status} />
                </td>
                <td className="p-3">{formatDate(c.createdAt?.toDate?.() || new Date())}</td>
                <td className="p-3 text-red-600 hover:underline cursor-pointer"
                    onClick={() => handleDelete(c.id)}>
                  Delete
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
