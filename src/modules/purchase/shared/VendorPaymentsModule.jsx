// src/pages/purchase/modules/VendorPaymentsModule.jsx
import { useState, useEffect } from "react";
import { Button } from "/src/components/ui/button";
import { Input } from "/src/components/ui/input";
import { Card } from "/src/components/ui/card";
import PaymentEntryModal from "../../PaymentEntryModal";
import { Plus, Search, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { createVendorPayment, updatePOBalance } from "/src/services/paymentService";

import { db } from "/src/firebase/config";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
  getDoc,
  deleteDoc,
  where,
  getDocs,
} from "firebase/firestore";

export default function VendorPaymentsModule() {
  const [payments, setPayments] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // 🔹 Load Vendor Payments
  useEffect(() => {
    const q = query(
      collection(db, "vendorPayments"),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPayments(list);
    });

    return () => unsub();
  }, []);

  // 🔹 Load Purchase Orders (for linking & balance updates)
  useEffect(() => {
    const q = query(
      collection(db, "purchaseOrders"),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPurchaseOrders(list);
    });

    return () => unsub();
  }, []);

  // 🔹 Helper: update / delete matching expense when payment changes
  const getLinkedExpenseDocs = async (paymentId) => {
    const q = query(
      collection(db, "expenses"),
      where("linked_payment_id", "==", paymentId)
    );
    const snap = await getDocs(q);
    return snap.docs;
  };

  const deleteExpenseForPayment = async (paymentId) => {
    const docs = await getLinkedExpenseDocs(paymentId);
    await Promise.all(docs.map((d) => deleteDoc(d.ref)));
  };

  // 🔹 Add Payment + Sync to Expenses + PO
  const handleAddPayment = async (data) => {
    try {
      await createVendorPayment(data);
      toast.success("Payment recorded & added to expenses");
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to record payment");
    }
  };

  // 🔹 (Optional future) Delete payment + reverse PO + delete expense
  const handleDeletePayment = async (payment) => {
    if (!window.confirm("Delete this payment?")) return;

    try {
      // 1. Delete expense mirror
      await deleteExpenseForPayment(payment.id);

      // 2. Delete payment
      await deleteDoc(doc(db, "vendorPayments", payment.id));

      // 3. Update PO balance (Recalculate from remaining payments)
      if (payment.poId) {
        await updatePOBalance(payment.poId);
      }

      toast.success("Payment & linked expense deleted");
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete payment");
    }
  };

  // 🔹 Search Filter
  const filteredPayments = payments.filter((p) => {
    const term = searchTerm.toLowerCase();
    return (
      (p.paymentNumber || "").toLowerCase().includes(term) ||
      (p.vendorName || "").toLowerCase().includes(term) ||
      (p.poNumber || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 p-4 md:p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search payments by number, vendor, PO..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <Button
          onClick={() => setIsModalOpen(true)}
          className="gap-2 bg-blue-600 text-white"
        >
          <Plus className="w-4 h-4" />
          Record Payment
        </Button>
      </div>

      {/* Payments List */}
      {filteredPayments.length === 0 ? (
        <Card className="p-12 text-center">
          <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Payments Recorded</h3>
          <p className="text-muted-foreground mb-4">
            Start recording vendor payments to track payables.
          </p>
          <Button onClick={() => setIsModalOpen(true)}>Record Payment</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredPayments.map((payment) => (
            <Card
              key={payment.id}
              className="p-6 hover:shadow-lg transition-shadow bg-white rounded-xl"
            >
              <div className="flex items-start justify-between mb-4">
                {/* Left */}
                <div>
                  <h3 className="font-semibold text-lg">
                    {payment.paymentNumber || "Payment"}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {payment.vendorName || "Unknown Vendor"}
                  </p>
                  {payment.poNumber && (
                    <p className="text-xs text-blue-600 mt-1">
                      Linked PO: {payment.poNumber}
                    </p>
                  )}
                </div>

                {/* Right */}
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{Number(payment.amount).toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {payment.paymentDate}
                  </p>
                  <div className="mt-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {payment.paymentMode}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer / Actions */}
              <div className="pt-4 border-t flex justify-between items-center">
                <p className="text-sm text-muted-foreground italic">
                  {payment.notes || "No notes"}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeletePayment(payment)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <PaymentEntryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddPayment}
        purchaseOrders={purchaseOrders}
      />
    </div>
  );
}
