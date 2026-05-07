// PurchaseBillsModule.jsx (Firebase version)
import { useState, useEffect } from "react";
import { Button } from "/src/components/ui/button";
import { Input } from "/src/components/ui/input";
import { Card } from "/src/components/ui/card";
import { Badge } from "/src/components/ui/badge";
import { Plus, Search, Pencil, Trash2, Receipt } from "lucide-react";
import { toast } from "sonner";


import { db } from "/src/firebase/config";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  orderBy,
} from "firebase/firestore";
import BillEntryModal from "../../BillEntryModal";

export default function PurchaseBillsModule() {
  const [bills, setBills] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBill, setEditingBill] = useState(null);

  /** -------------------------------
   * 🔥 Real-time Firestore Sync
   * ------------------------------- */
  useEffect(() => {
    const q = collection(db, "purchaseBills");

    const unsub = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setBills(list);
    });

    return () => unsub();
  }, []);

  /** -------------------------------
   * ➕ Add New Bill (Firestore)
   * ------------------------------- */
  const handleAddBill = async (data) => {
    try {
      await addDoc(collection(db, "purchaseBills"), {
        ...data,
        billNumber: `BILL-${new Date().getFullYear()}-${String(
          bills.length + 1
        ).padStart(3, "0")}`,
        paidAmount: 0,
        balanceAmount: data.totalAmount,
        status: "Unpaid",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      toast.success("Bill added successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to add bill");
    }
  };

  /** -------------------------------
   * ✏ Edit Bill (Firestore)
   * ------------------------------- */
  const handleEditBill = async (data) => {
    try {
      const ref = doc(db, "purchaseBills", editingBill.id);
      await updateDoc(ref, {
        ...data,
        updatedAt: serverTimestamp(),
      });

      setEditingBill(null);
      toast.success("Bill updated successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update bill");
    }
  };

  /** -------------------------------
   * ❌ Delete Bill (Firestore)
   * ------------------------------- */
  const handleDeleteBill = async (id) => {
    if (!confirm("Are you sure you want to delete this bill?")) return;

    try {
      await deleteDoc(doc(db, "purchaseBills", id));
      toast.success("Bill deleted successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete bill");
    }
  };

  /** -------------------------------
   * 🔍 Search + Filter
   * ------------------------------- */
  const filteredBills = bills.filter((bill) => {
    const matchesSearch =
      bill.billNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.vendorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.vendorBillNumber?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      filterStatus === "all" || bill.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  /** -------------------------------
   * 🎨 Status Colors
   * ------------------------------- */
  const getStatusColor = (status) => {
    switch (status) {
      case "Paid":
        return "bg-green-500/20 text-green-600";
      case "Partially Paid":
        return "bg-blue-500/20 text-blue-600";
      case "Unpaid":
        return "bg-yellow-500/20 text-yellow-600";
      case "Overdue":
        return "bg-red-500/20 text-red-600";
      default:
        return "bg-gray-300 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* -------------------------------
        🔎 Search + Add Bill
      --------------------------------*/}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 w-full sm:max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search bills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-background border border-input rounded-md text-sm"
          >
            <option value="all">All Status</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>

          <Button onClick={() => setIsModalOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Add Bill
          </Button>
        </div>
      </div>

      {/* -------------------------------
        📄 Bills List
      --------------------------------*/}
      {filteredBills.length === 0 ? (
        <Card className="p-12 text-center">
          <Receipt className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Bills Found</h3>
          <p className="text-muted-foreground mb-4">
            Add your first purchase bill
          </p>
          <Button onClick={() => setIsModalOpen(true)}>Add Bill</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredBills.map((bill) => (
            <Card key={bill.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-lg">{bill.billNumber}</h3>
                    <Badge className={getStatusColor(bill.status)}>
                      {bill.status}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground">{bill.vendorName}</p>
                  <p className="text-sm text-muted-foreground">
                    Vendor Bill: {bill.vendorBillNumber}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold">₹{bill.totalAmount?.toLocaleString()}</p>
                  {bill.balanceAmount > 0 && (
                    <p className="text-sm text-orange-500">
                      Due: ₹{bill.balanceAmount.toLocaleString()}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-xs text-muted-foreground">Bill Date</p>
                  <p className="text-sm font-medium">
                    {bill.billDate
                      ? new Date(bill.billDate).toLocaleDateString()
                      : "--"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Due Date</p>
                  <p className="text-sm font-medium">
                    {bill.dueDate
                      ? new Date(bill.dueDate).toLocaleDateString()
                      : "--"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Paid Amount</p>
                  <p className="text-sm font-medium">
                    ₹{bill.paidAmount?.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Items</p>
                  <p className="text-sm font-medium">{bill.items?.length || 0}</p>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingBill(bill);
                    setIsModalOpen(true);
                  }}
                  className="gap-2"
                >
                  <Pencil className="w-4 h-4" />
                  Edit
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteBill(bill.id)}
                  className="gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* -------------------------------
        🧾 Bill Entry Modal
      --------------------------------*/}
      <BillEntryModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBill(null);
        }}
        onSubmit={editingBill ? handleEditBill : handleAddBill}
        bill={editingBill}
      />
    </div>
  );
}
