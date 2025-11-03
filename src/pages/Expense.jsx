import { useState, useEffect } from "react";
import { db } from "/src/firebase/config";
import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  Timestamp,
} from "firebase/firestore";
import { Pencil, Trash2 } from "lucide-react";

export default function Expense() {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({
    category: "",
    description: "",
    amount: "",
    date: "",
  });
  const [editId, setEditId] = useState(null);

  // 🔁 Fetch expenses in real-time
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "expenses"), (snapshot) => {
      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      // Sort by date (latest first)
      data.sort((a, b) => (b.date?.seconds || 0) - (a.date?.seconds || 0));
      setExpenses(data);
    });
    return () => unsub();
  }, []);

  // 📝 Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 💾 Add or Update Expense
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.category || !form.amount || !form.date) {
      alert("Please fill all required fields!");
      return;
    }

    if (editId) {
      const ref = doc(db, "expenses", editId);
      await updateDoc(ref, {
        category: form.category,
        description: form.description,
        amount: Number(form.amount),
        date: Timestamp.fromDate(new Date(form.date)),
      });
      setEditId(null);
    } else {
      await addDoc(collection(db, "expenses"), {
        ...form,
        amount: Number(form.amount),
        date: Timestamp.fromDate(new Date(form.date)),
      });
    }

    // Reset form
    setForm({ category: "", description: "", amount: "", date: "" });
  };

  // ✏️ Edit Expense
  const handleEdit = (item) => {
    setEditId(item.id);
    setForm({
      category: item.category,
      description: item.description,
      amount: item.amount,
      date: item.date
        ? new Date(item.date.seconds * 1000).toISOString().split("T")[0]
        : "",
    });
  };

  // 🗑️ Delete Expense
  const handleDelete = async (id) => {
    if (confirm("Delete this expense?")) {
      await deleteDoc(doc(db, "expenses", id));
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Expense Management</h1>

      {/* ---- Add/Edit Form ---- */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-4 rounded-2xl shadow mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <input
          name="category"
          placeholder="Category"
          value={form.category}
          onChange={handleChange}
          className="border p-2 rounded"
          required
        />
        <input
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          className="border p-2 rounded"
        />
        <input
          name="amount"
          type="number"
          placeholder="Amount (₹)"
          value={form.amount}
          onChange={handleChange}
          className="border p-2 rounded"
          required
        />
        <input
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          className="border p-2 rounded"
          required
        />

        <div className="col-span-full flex justify-end mt-2">
          <button
            type="submit"
            className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition"
          >
            {editId ? "Update Expense" : "Add Expense"}
          </button>
        </div>
      </form>

      {/* ---- Expense Table ---- */}
      <div className="bg-white p-4 rounded-2xl shadow overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 text-gray-600 text-sm">
              <th className="p-3 border-b">Category</th>
              <th className="p-3 border-b">Description</th>
              <th className="p-3 border-b">Amount (₹)</th>
              <th className="p-3 border-b">Date</th>
              <th className="p-3 border-b text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length > 0 ? (
              expenses.map((item) => (
                <tr
                  key={item.id}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="p-3">{item.category}</td>
                  <td className="p-3">{item.description}</td>
                  <td className="p-3 text-green-600 font-medium">
                    ₹{item.amount}
                  </td>
                  <td className="p-3">
                    {item.date
                      ? new Date(item.date.seconds * 1000).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="p-3 text-center flex justify-center gap-3">
                    <button
                      onClick={() => handleEdit(item)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="text-center py-6 text-gray-500 italic"
                >
                  No expenses added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
