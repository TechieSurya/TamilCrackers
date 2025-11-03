import { useEffect, useState } from "react";
import { getCustomers } from "/src/firebase/customers";
import { createInvoice } from "/src/firebase/invoices";
import { useNavigate } from "react-router-dom";
import { formatMoney } from "/src/utils/formatMoney";

export default function Billing() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [items, setItems] = useState([{ name: "", qty: 1, rate: 0 }]);
  const [taxPercent, setTaxPercent] = useState(12);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchCustomers() {
      const list = await getCustomers();
      setCustomers(list);
    }
    fetchCustomers();
  }, []);

  const handleAddRow = () => setItems([...items, { name: "", qty: 1, rate: 0 }]);
  const handleChange = (i, field, value) => {
    const newItems = [...items];
    newItems[i][field] = value;
    setItems(newItems);
  };

  const subTotal = items.reduce((sum, item) => sum + item.qty * item.rate, 0);
  const taxAmount = (subTotal * taxPercent) / 100;
  const grandTotal = subTotal + taxAmount;

  const handleSaveInvoice = async () => {
    if (!selectedCustomer) return alert("Select a customer!");
    const invoice = {
      invoiceNo: "INV-" + Date.now(),
      customerId: selectedCustomer,
      items,
      subTotal,
      taxPercent,
      taxAmount,
      grandTotal,
      invoiceDate: new Date(),
    };
    await createInvoice(invoice);
    alert("Invoice Created Successfully!");
    navigate("/invoice-print/" + invoice.invoiceNo);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">Billing</h1>

      <div className="bg-white p-4 rounded-2xl shadow mb-6">
        <label className="block mb-2 font-semibold">Select Customer</label>
        <select
          className="border px-3 py-2 rounded-lg w-full mb-4"
          value={selectedCustomer}
          onChange={(e) => setSelectedCustomer(e.target.value)}
        >
          <option value="">-- Choose Customer --</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
          ))}
        </select>

        <h2 className="font-semibold mb-2">Invoice Items</h2>
        <table className="w-full text-sm border mb-3">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2 border">Item</th>
              <th className="p-2 border">Qty</th>
              <th className="p-2 border">Rate</th>
              <th className="p-2 border">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i}>
                <td className="p-2 border">
                  <input
                    className="w-full border rounded px-2"
                    value={item.name}
                    onChange={(e) => handleChange(i, "name", e.target.value)}
                    placeholder="Product name"
                  />
                </td>
                <td className="p-2 border text-center">
                  <input
                    type="number"
                    className="w-16 border rounded text-center"
                    value={item.qty}
                    onChange={(e) => handleChange(i, "qty", Number(e.target.value))}
                  />
                </td>
                <td className="p-2 border text-center">
                  <input
                    type="number"
                    className="w-20 border rounded text-center"
                    value={item.rate}
                    onChange={(e) => handleChange(i, "rate", Number(e.target.value))}
                  />
                </td>
                <td className="p-2 border text-right">
                  {formatMoney(item.qty * item.rate)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button onClick={handleAddRow} className="bg-gray-800 text-white px-3 py-2 rounded-lg mb-4">
          + Add Item
        </button>

        <div className="text-right space-y-1">
          <p>Subtotal: {formatMoney(subTotal)}</p>
          <p>GST ({taxPercent}%): {formatMoney(taxAmount)}</p>
          <p className="font-semibold">Grand Total: {formatMoney(grandTotal)}</p>
        </div>

        <div className="mt-4 text-right">
          <button
            onClick={handleSaveInvoice}
            className="bg-black text-white px-6 py-2 rounded-lg"
          >
            Save & Print
          </button>
        </div>
      </div>
    </div>
  );
}
