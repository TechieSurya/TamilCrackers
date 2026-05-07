import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Download,
  Edit,
  Trash2,
  User,
  Users,
  Mail,
  Phone,
  MapPin,
  AlertTriangle,
  Tag
} from "lucide-react";
import { toast } from "sonner";

// Firebase Imports
import { db } from "/src/firebase/config";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";

// Component Imports
import CustomerFormModal from "./shared/CustomerFormModal.jsx";

// --- Inline UI Components ---

const Button = ({ children, variant = "primary", size = "default", className = "", ...props }) => {
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50",
    ghost: "hover:bg-gray-100 text-gray-600",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  const sizes = {
    default: "h-9 px-4 py-2 text-sm",
    sm: "h-8 px-3 text-xs",
    icon: "h-9 w-9 p-2",
  };
  return (
    <button 
      className={`inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.default} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
};

const Input = ({ className = "", ...props }) => (
  <input 
    className={`flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${className}`} 
    {...props} 
  />
);

const Card = ({ children, className = "" }) => (
  <div className={`bg-white border border-gray-200 rounded-xl shadow-sm ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, className = "" }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${className}`}>
    {children}
  </span>
);

const Select = ({ value, onChange, options, placeholder, className = "" }) => (
  <div className={`relative ${className}`}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="flex h-9 w-full appearance-none items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <div className="absolute right-3 top-2.5 pointer-events-none opacity-50">
       <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m1 1 4 4 4-4"/></svg>
    </div>
  </div>
);


// --- Main Component ---

export default function CustomerModule() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedTag, setSelectedTag] = useState("All"); // New Tag Filter State
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [deleteCustomerId, setDeleteCustomerId] = useState(null);

  // 🔹 Fetch Customers
  async function fetchCustomers() {
    setLoading(true);
    try {
      const snapshot = await getDocs(collection(db, "customers"));
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setCustomers(list);
    } catch (error) {
      console.error("Error fetching customers:", error);
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCustomers();
  }, []);

  // 🔹 Delete Customer
  async function handleDelete() {
    if (!deleteCustomerId) return;
    try {
      await deleteDoc(doc(db, "customers", deleteCustomerId));
      toast.success("Customer record deleted");
      fetchCustomers();
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete customer");
    } finally {
      setDeleteCustomerId(null);
    }
  }

  // 🔹 Unique Tags Logic
  // Extract all unique tags from the customer list for the filter dropdown
  const uniqueTags = React.useMemo(() => {
    const allTags = customers.flatMap(c => c.tags || []);
    return Array.from(new Set(allTags)).sort();
  }, [customers]);

  // 🔹 Filter Logic (Updated with Tag Filter)
  const filtered = customers.filter((c) => {
    const matchesSearch =
      c.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone?.includes(searchTerm);
      
    const status = c.status || "Active"; 
    const matchesStatus = selectedStatus === "All" || status === selectedStatus;
    
    // Check if customer has the selected tag (if not "All")
    const matchesTag = selectedTag === "All" || (c.tags && c.tags.includes(selectedTag));
    
    return matchesSearch && matchesStatus && matchesTag;
  });

  const getStatusColor = (status = "Active") => {
    switch (status) {
      case "Active": return "bg-green-50 text-green-700 border-green-200";
      case "Inactive": return "bg-gray-50 text-gray-700 border-gray-200";
      case "At Risk": return "bg-red-50 text-red-700 border-red-200";
      default: return "bg-blue-50 text-blue-700 border-blue-200";
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6 bg-gray-50 min-h-screen">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
          <p className="text-gray-500 text-sm">View and manage your customer base</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <Button variant="outline" className="flex-1 sm:flex-none">
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button 
            onClick={() => { setEditingCustomer(null); setShowAddModal(true); }} 
            className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Customer
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search customers by name, phone, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Filters Group */}
          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
            
            {/* Tag Filter Dropdown */}
            <div className="w-full sm:w-48">
                <Select
                    value={selectedTag}
                    onChange={(val) => setSelectedTag(val)}
                    placeholder="Filter by Tag"
                    options={[
                        { value: "All", label: "All Tags" },
                        ...uniqueTags.map(tag => ({ value: tag, label: tag }))
                    ]}
                />
            </div>

            {/* Status Filter Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar bg-gray-100 p-1 rounded-md">
                {["All", "Active", "Inactive"].map((s) => (
                <button
                    key={s}
                    onClick={() => setSelectedStatus(s)}
                    className={`px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap transition-all ${
                    selectedStatus === s
                        ? "bg-white text-blue-600 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                    {s}
                </button>
                ))}
            </div>

          </div>
        </div>
      </Card>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-20">
             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-blue-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">No customers found</h3>
          <p className="text-gray-500 mb-6 text-sm">Try adjusting your search or filters.</p>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4 mr-2" /> Add Customer
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((c) => (
            <Card key={c.id} className="p-5 hover:shadow-md transition-shadow duration-200 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                    {c.name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 line-clamp-1">{c.name}</h3>
                    <p className="text-xs text-gray-500 line-clamp-1">{c.company || "Individual"}</p>
                  </div>
                </div>
                <Badge className={getStatusColor(c.status)}>
                   {c.status || "Active"}
                </Badge>
              </div>

              {/* Tags Display */}
              {c.tags && c.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                      {c.tags.map(tag => (
                          <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold  bg-blue-50 text-blue-400 border border-gray-200">
                              <Tag className="w-3 h-3 mr-1 opacity-80 text-blue-400" /> {tag}
                          </span>
                      ))}
                  </div>
              )}

              <div className="space-y-2.5 text-sm text-gray-600 mb-4 flex-1">
                {c.phone && (
                   <div className="flex items-center gap-2">
                     <Phone className="w-4 h-4 text-gray-400" />
                     <span>{c.phone}</span>
                   </div>
                )}
                {c.email && (
                   <div className="flex items-center gap-2">
                     <Mail className="w-4 h-4 text-gray-400" />
                     <span className="truncate">{c.email}</span>
                   </div>
                )}
                {c.location && (
                   <div className="flex items-center gap-2">
                     <MapPin className="w-4 h-4 text-gray-400" />
                     <span className="truncate">{c.location}</span>
                   </div>
                )}
              </div>

              <div className="flex items-center gap-2 border-t pt-4 mt-auto">
                 <Button 
                   variant="outline" 
                   size="sm" 
                   className="flex-1 border-blue-200 text-blue-700 hover:bg-blue-50"
                   onClick={() => { setEditingCustomer(c); setShowEditModal(true); }}
                 >
                    <Edit className="w-3 h-3 mr-1.5" /> Edit
                 </Button>
                 <Button 
                   variant="ghost" 
                   size="sm" 
                   className="text-red-600 hover:bg-red-50"
                   onClick={() => setDeleteCustomerId(c.id)}
                 >
                    <Trash2 className="w-4 h-4" />
                 </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modals */}
      
      <CustomerFormModal
        isOpen={showAddModal}
        onOpenChange={setShowAddModal}
        onSuccess={fetchCustomers}
      />

      {editingCustomer && (
        <CustomerFormModal
          isOpen={showEditModal}
          onOpenChange={(open) => {
             setShowEditModal(open);
             if (!open) setEditingCustomer(null);
          }}
          customer={editingCustomer}
          onSuccess={fetchCustomers}
        />
      )}

      {/* Custom Delete Confirmation Modal */}
      {!!deleteCustomerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white w-full max-w-md rounded-xl shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                        <AlertTriangle className="w-6 h-6" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Delete Customer?</h3>
                        <p className="text-sm text-gray-500">This action cannot be undone.</p>
                    </div>
                </div>
                <p className="text-sm text-gray-600 mb-6">
                    Are you sure you want to delete this customer record from the database?
                </p>
                <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={() => setDeleteCustomerId(null)}>Cancel</Button>
                    <Button variant="danger" onClick={handleDelete}>Delete</Button>
                </div>
            </div>
        </div>
      )}

    </div>
  );
}