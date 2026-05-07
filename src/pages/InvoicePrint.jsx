import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "/src/firebase/config";
import { formatMoney } from "/src/utils/formatMoney";
import { formatDate } from "/src/utils/formatDate";

export default function InvoicePrint() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);

  useEffect(() => {
    async function fetchInvoice() {
      const docRef = doc(db, "invoices", id);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) setInvoice(snapshot.data());
    }
    fetchInvoice();
  }, [id]);

  useEffect(() => {
    if (invoice) window.print();
  }, [invoice]);

  if (!invoice) return <div className="p-4">Loading...</div>;

  return (
    <div className="w-[80mm] mx-auto font-mono text-[12px] leading-5 p-2">
      <h2 className="text-center text-lg font-bold">CrackersShop</h2>
      <p className="text-center text-sm">Trichy, Tamil Nadu</p>
      <hr className="my-2 border-dashed" />
      <p>Bill No: {invoice.invoiceNo}</p>
      <p>Date: {formatDate(invoice.invoiceDate.toDate())}</p>
      <p>Customer: {invoice.customerName || "N/A"}</p>
      <hr className="my-2 border-dashed" />

      <table className="w-full text-[11px]">
        <thead>
          <tr>
            <th className="text-left">Item</th>
            <th className="text-center">Qty</th>
            <th className="text-right">Amt</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, i) => (
            <tr key={i}>
              <td>{item.name}</td>
              <td className="text-center">{item.qty}</td>
              <td className="text-right">{formatMoney(item.qty * item.rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <hr className="my-2 border-dashed" />
      <p>Subtotal: {formatMoney(invoice.subTotal)}</p>
      <p>GST ({invoice.taxPercent}%): {formatMoney(invoice.taxAmount)}</p>
      <p className="font-bold text-sm">Total: {formatMoney(invoice.grandTotal)}</p>
      <hr className="my-2 border-dashed" />
      <p className="text-center text-sm">Thank You! Visit Again</p>
    </div>
  );
}
