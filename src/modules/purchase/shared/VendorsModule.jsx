// VendorsModule.jsx
import { useState, useEffect } from "react";
import { Button } from "/src/components/ui/button";
import { Input } from "/src/components/ui/input";
import { Card } from "/src/components/ui/card";
import { Badge } from "/src/components/ui/badge";
import { Plus, Search, Pencil, Trash2, Building2 } from "lucide-react";
import { toast } from "sonner";
import VendorFormModal from "../../VendorFormModal";

// Firebase
import { db } from "/src/firebase/config";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";

export default function VendorsModule() {
  const [vendors, setVendors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);

  // 🔄 Load Vendors Real-time from Firebase
  useEffect(() => {
    const q = query(collection(db, "vendors"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snap) => {
      setVendors(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    return () => unsubscribe();
  }, []);

  // ➕ Add Vendor
  const handleAddVendor = async (data) => {
    try {
      await addDoc(collection(db, "vendors"), {
        ...data,
        vendorCode: `VEN${String(vendors.length + 1).padStart(3, "0")}`,
        totalPurchased: 0,
        outstandingBalance: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      toast.success("Vendor added successfully");
    } catch (error) {
      toast.error("Error adding vendor");
      console.error(error);
    }
  };

  // ✏ Edit Vendor
  const handleEditVendor = async (updated) => {
    try {
      const vendorRef = doc(db, "vendors", editingVendor.id);
      await updateDoc(vendorRef, {
        ...updated,
        updatedAt: new Date().toISOString(),
      });
      toast.success("Vendor updated successfully");
      setEditingVendor(null);
    } catch (error) {
      toast.error("Error updating vendor");
      console.error(error);
    }
  };

  // ❌ Delete Vendor
  const handleDeleteVendor = async (id) => {
    if (!confirm("Are you sure you want to delete this vendor?")) return;

    try {
      await deleteDoc(doc(db, "vendors", id));
      toast.success("Vendor deleted");
    } catch (error) {
      toast.error("Error deleting vendor");
      console.error(error);
    }
  };

  // 🔍 Search + Filter logic
  const filteredVendors = vendors.filter((vendor) => {
    const keyword = searchTerm.toLowerCase();
    const matchesSearch =
      vendor.companyName?.toLowerCase().includes(keyword) ||
      vendor.vendorCode?.toLowerCase().includes(keyword) ||
      vendor.contactPerson?.toLowerCase().includes(keyword);

    const matchesStatus =
      filterStatus === "all" || vendor.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 bg-white">
      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 w-full sm:max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search vendors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 border rounded-md text-sm"
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Blocked">Blocked</option>
          </select>

          <Button onClick={() => setIsModalOpen(true)} className="gap-2 bg-blue-600 text-white">
            <Plus className="w-4 h-4" /> Add Vendor
          </Button>
        </div>
      </div>

      {/* Vendor List */}
      {filteredVendors.length === 0 ? (
        <Card className="p-12 text-center">
          <Building2 className="w-12 h-12 mx-auto text-[#56699D] mb-4" />
          <h3 className="text-lg font-semibold">No Vendors Found</h3>
          <p className="text-muted-foreground mb-4">
            Add your first vendor to get started
          </p>
          <Button onClick={() => setIsModalOpen(true)} className="bg-blue-500 text-white font-semibold">Add Vendor</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVendors.map((vendor) => (
            <Card key={vendor.id} className="p-6 hover:shadow-lg transition">
              <div className="flex justify-between">
                <div>
                  <h3 className="font-semibold text-lg">
                    {vendor.companyName}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {vendor.vendorCode}
                  </p>
                </div>

                <Badge
                  className={
                    vendor.status === "Active"
                      ? "bg-green-500/20 text-green-600"
                      : vendor.status === "Inactive"
                      ? "bg-gray-500/20 text-gray-600"
                      : "bg-red-500/20 text-red-600"
                  }
                >
                  {vendor.status}
                </Badge>
              </div>

              <div className="text-sm mt-3 space-y-1">
                <p><strong>Contact:</strong> {vendor.contactPerson}</p>
                <p><strong>Phone:</strong> {vendor.phone}</p>
                <p><strong>Address:</strong> {vendor.address}</p>
              </div>

              <div className="flex justify-between border-t pt-3 mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingVendor(vendor);
                    setIsModalOpen(true);
                  }}
                >
                  <Pencil className="w-4 h-4" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteVendor(vendor.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      <VendorFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setEditingVendor(null);
          setIsModalOpen(false);
        }}
        vendor={editingVendor}
        onSubmit={editingVendor ? handleEditVendor : handleAddVendor}
      />
    </div>
  );
}
