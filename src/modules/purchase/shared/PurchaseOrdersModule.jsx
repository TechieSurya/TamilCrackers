// PurchaseOrdersModule.jsx
import { useState, useEffect } from "react";
import { Button } from "/src/components/ui/button";
import { Input } from "/src/components/ui/input";
import { Card } from "/src/components/ui/card";
import { Badge } from "/src/components/ui/badge";
import { Plus, Search, Pencil, Trash2, FileText, CreditCard } from "lucide-react";
import { toast } from "sonner";
import PurchaseOrderModal from "../../PurchaseOrderModal";
import { db } from "/src/firebase/config";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp
} from "firebase/firestore";

export default function PurchaseOrdersModule() {
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "purchaseOrders"), orderBy("createdAt", "desc"));

    const unsub = onSnapshot(q, (snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const handleAddOrder = (data) => {
    setIsModalOpen(false);
    // Toast is already handled in the Modal
  };

  const handleEditOrder = (data) => {
    setIsModalOpen(false);
    setEditingOrder(null);
    // Toast is already handled in the Modal
  };

  const revertInventoryStock = async (itemsList) => {
    const batchPromises = itemsList.map(async (item) => {
      if (!item.productId) return;
      const productRef = doc(db, "products", item.productId);
      const productSnap = await getDoc(productRef);

      if (productSnap.exists()) {
        const currentStock = productSnap.data().stockCount || 0;
        const qtyToRevert = Number(item.quantity) || 0;
        const newStock = Math.max(currentStock - qtyToRevert, 0);

        await updateDoc(productRef, {
          stockCount: newStock,
          inStock: newStock > 0,
          updatedAt: serverTimestamp(),
        });
      }
    });
    await Promise.all(batchPromises);
  };

  const handleDeleteOrder = async (id) => {
    if (!confirm("Delete this Purchase Order?")) return;

    try {
      const orderRef = doc(db, "purchaseOrders", id);
      const orderSnap = await getDoc(orderRef);

      if (orderSnap.exists()) {
        const orderData = orderSnap.data();

        // If inventory was applied, revert it before deleting
        if (orderData.inventoryApplied && orderData.items && orderData.items.length > 0) {
          await revertInventoryStock(orderData.items);
          toast.info("Stock reverted for deleted order");
        }

        await deleteDoc(orderRef);
        toast.success("Purchase Order Deleted");
      }
    } catch (error) {
      console.error("Error deleting order:", error);
      toast.error("Failed to delete order");
    }
  };

  const filtered = orders.filter((o) =>
    (o.vendorName || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (s) =>
  ({
    Draft: "bg-gray-300 text-gray-700",
    "Partially Paid": "bg-blue-300 text-blue-700",
    "Fully Paid": "bg-green-300 text-green-700",
  }[s] || "bg-gray-400 text-white");

  return (
    <div className="space-y-6">
      <div className="flex gap-3 justify-between items-center">
        <Input
          placeholder="Search Purchase Orders..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-xs"
        />

        <Button className="bg-blue-600 text-white gap-2" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" /> Create Purchase Order
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="w-10 h-10 mx-auto text-gray-400 mb-3" />
          No Purchase Orders Found
        </Card>
      ) : (
        filtered.map((order) => (
          <Card key={order.id} className="p-5 flex justify-between">
            <div>
              <h3 className="font-bold text-lg">{order.poNumber}</h3>
              <p className="text-gray-600">{order.vendorName}</p>

              <p className="text-sm mt-1 text-amber-600">
                Due: ₹{order.balanceAmount?.toLocaleString()}
              </p>
              <p className="text-xs text-gray-500">
                Paid: ₹{order.paidAmount?.toLocaleString()}
              </p>
            </div>

            <div className="text-right">
              <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
              <p className="font-bold text-xl mt-1">
                ₹{order.totalAmount?.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500">
                {order.items?.length} items
              </p>

              <div className="flex gap-2 justify-end mt-3">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingOrder(order);
                    setIsModalOpen(true);
                  }}
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDeleteOrder(order.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))
      )}

      <PurchaseOrderModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingOrder(null);
        }}
        onSubmit={editingOrder ? handleEditOrder : handleAddOrder}
        order={editingOrder}
      />
    </div>
  );
}
