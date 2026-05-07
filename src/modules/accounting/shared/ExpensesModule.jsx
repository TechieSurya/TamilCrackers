import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Plus,
  Filter,
  FileText,
  DollarSign,
  Calendar,
  User,
  Briefcase,
  Trash2,
  Edit,
  X,
  CheckCircle
} from "lucide-react";
import { toast } from "sonner";

// Firebase Imports
import { db } from "/src/firebase/config";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "firebase/firestore";

// --- Inline UI Components for Stability ---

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
    icon: "h-8 w-8 p-1.5",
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
    className={`flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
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

const Select = ({ value, onChange, options, placeholder }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="flex h-9 w-full appearance-none items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
    >
      {placeholder && <option value="" disabled>{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

// --- Main Component ---

export default function ExpensesModule() {
  // Data State
  const [expenses, setExpenses] = useState([]);
  const [salaries, setSalaries] = useState([]); // State for salary data
  const [loading, setLoading] = useState(true);

  // Filter State
  const [selectedTag, setSelectedTag] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    description: "",
    category: "General", // General, Vendor, Rent, etc.
    vendor: "", // Vendor Name or Employee Name
    amount: "",
    expense_date: new Date().toISOString().split("T")[0],
    payment_method: "Cash",
    notes: ""
  });

  // 1. Fetch Data (Expenses & Salaries)
  useEffect(() => {
    setLoading(true);

    // Fetch Expenses
    const unsubExpenses = onSnapshot(query(collection(db, "expenses"), orderBy("expense_date", "desc")), (snap) => {
      setExpenses(snap.docs.map(doc => ({ id: doc.id, type: 'expense', ...doc.data() })));
    });

    // Fetch Salaries
    const unsubSalaries = onSnapshot(query(collection(db, "salaries"), orderBy("pay_period_start", "desc")), (snap) => {
      // Only consider 'Paid' salaries as actual expenses
      const paidSalaries = snap.docs
        .map(doc => ({ id: doc.id, type: 'salary', ...doc.data() }))
        .filter(s => s.status === 'paid');
      setSalaries(paidSalaries);
    });

    setLoading(false);
    return () => {
      unsubExpenses();
      unsubSalaries();
    };
  }, []);

  // 2. Merge & Prepare Data
  const allData = useMemo(() => {
    // Transform salary records into expense-like objects
    const salaryExpenses = salaries.map(s => ({
      id: s.id,
      type: 'salary', // Mark as salary type
      description: `Salary Payment: ${s.employee_name}`,
      category: 'Salary',
      vendor: s.employee_name, // Use employee name as "vendor"
      amount: s.net_salary,
      expense_date: s.updatedAt?.toDate().toISOString().split('T')[0] || s.pay_period_start, // Use payment date if available
      payment_method: s.payment_method || 'Bank Transfer',
      originalData: s // Keep original data just in case
    }));

    // Combine manual expenses and salary expenses
    return [...expenses, ...salaryExpenses].sort((a, b) => {
      // Sort by date descending
      const dateA = new Date(a.expense_date || a.createdAt);
      const dateB = new Date(b.expense_date || b.createdAt);
      return dateB - dateA;
    });
  }, [expenses, salaries]);

  // 3. Extract Unique Tags (Categories)
  const tags = useMemo(() => {
    const unique = new Set(['All', 'Salary']); // Default tags
    expenses.forEach(e => {
      if (e.category) unique.add(e.category);
    });
    // Ensure 'Salary' is always available if there are salary records
    if (salaries.length > 0) unique.add('Salary');

    return Array.from(unique).sort();
  }, [expenses, salaries]);

  // 4. Filter Logic
  const filteredData = allData.filter(item => {
    // Tag Filter
    const tagMatch = selectedTag === "All" || item.category === selectedTag;

    // Search Filter
    const searchLower = searchTerm.toLowerCase();
    const searchMatch =
      item.description?.toLowerCase().includes(searchLower) ||
      item.vendor?.toLowerCase().includes(searchLower) ||
      item.amount?.toString().includes(searchLower) ||
      item.category?.toLowerCase().includes(searchLower);

    return tagMatch && searchMatch;
  });

  // 5. Stats
  const totalAmount = filteredData.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  // --- Handlers ---

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        amount: Number(formData.amount),
        updatedAt: serverTimestamp()
      };

      let expenseId = editingId;

      if (editingId) {
        await updateDoc(doc(db, "expenses", editingId), payload);
        toast.success("Expense updated");
      } else {
        const docRef = await addDoc(collection(db, "expenses"), {
          ...payload,
          createdAt: serverTimestamp()
        });
        expenseId = docRef.id;
        toast.success("Expense added");

        // Add to Ledger
        await addDoc(collection(db, "ledger"), {
          type: "Expense",
          description: formData.description,
          category: formData.category,
          amount: Number(formData.amount),
          referenceId: expenseId,
          date: formData.expense_date,
          createdAt: serverTimestamp()
        });
      }
      closeModal();
    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Failed to save expense");
    }
  };

  const handleDelete = async (id, type) => {
    if (type === 'salary') {
      toast.error("Cannot delete salary records from here. Use Salary Module.");
      return;
    }
    if (!window.confirm("Delete this expense record?")) return;

    try {
      await deleteDoc(doc(db, "expenses", id));
      toast.success("Expense deleted");
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  const openModal = (item = null) => {
    if (item) {
      if (item.type === 'salary') {
        toast.info("View Salary details in Salary Module");
        return;
      }
      setEditingId(item.id);
      setFormData({
        description: item.description,
        category: item.category,
        vendor: item.vendor,
        amount: item.amount,
        expense_date: item.expense_date,
        payment_method: item.payment_method,
        notes: item.notes || ""
      });
    } else {
      setEditingId(null);
      setFormData({
        description: "",
        category: "General",
        vendor: "",
        amount: "",
        expense_date: new Date().toISOString().split("T")[0],
        payment_method: "Cash",
        notes: ""
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount || 0);

  // --- Render Dynamic Columns ---
  const renderTableHeaders = () => {
    // Headers can adapt based on the selected tag if desired
    if (selectedTag === 'Salary') {
      return (
        <>
          <th className="px-4 py-3 text-left">Payment Date</th>
          <th className="px-4 py-3 text-left">Employee</th>
          <th className="px-4 py-3 text-left">Description</th>
          <th className="px-4 py-3 text-right">Amount</th>
          <th className="px-4 py-3 text-center">Source</th>
        </>
      );
    } else {
      // General View
      return (
        <>
          <th className="px-4 py-3 text-left">Date</th>
          <th className="px-4 py-3 text-left">Description</th>
          <th className="px-4 py-3 text-left">Category</th>
          <th className="px-4 py-3 text-left">Payee</th>
          <th className="px-4 py-3 text-right">Amount</th>
          <th className="px-4 py-3 text-center">Actions</th>
        </>
      );
    }
  };

  const renderRow = (item) => {
    if (selectedTag === 'Salary') {
      // Salary Specific Row
      return (
        <tr key={item.id} className="border-b hover:bg-gray-50">
          <td className="px-4 py-3 text-gray-600">{item.expense_date}</td>
          <td className="px-4 py-3 font-medium text-gray-900">{item.vendor}</td>
          <td className="px-4 py-3 text-gray-500">{item.description}</td>
          <td className="px-4 py-3 text-right font-semibold">{formatCurrency(item.amount)}</td>
          <td className="px-4 py-3 text-center">
            <Badge className="bg-blue-50 text-blue-700 border-blue-200">Salary Module</Badge>
          </td>
        </tr>
      );
    } else {
      // General Row
      return (
        <tr key={item.id} className="border-b hover:bg-gray-50">
          <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{item.expense_date}</td>
          <td className="px-4 py-3 font-medium text-gray-900">{item.description}</td>
          <td className="px-4 py-3">
            <Badge className={`
                ${item.category === 'Salary' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                item.category === 'Vendor' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                  'bg-gray-100 text-gray-700 border-gray-200'}
            `}>
              {item.category}
            </Badge>
          </td>
          <td className="px-4 py-3 text-gray-600">{item.vendor || '-'}</td>
          <td className="px-4 py-3 text-right font-semibold">{formatCurrency(item.amount)}</td>
          <td className="px-4 py-3 text-center flex justify-center gap-2">
            {item.type === 'salary' ? (
              <span className="text-xs text-gray-400 italic">Auto-generated</span>
            ) : (
              <>
                <Button variant="ghost" size="icon" onClick={() => openModal(item)}><Edit className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id, item.type)} className="text-red-500"><Trash2 className="w-4 h-4" /></Button>
              </>
            )}
          </td>
        </tr>
      );
    }
  };

  return (
    <div className="space-y-6 p-2">

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">

          {/* Tag Filters */}
          <div className="flex flex-wrap gap-2">
            {tags.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${selectedTag === tag
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-blue-300"
                  }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Search & Add */}
          <div className="flex gap-3 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-64">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <Input
                placeholder={selectedTag === 'Salary' ? "Search Employee..." : "Search Expenses..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <Button onClick={() => openModal()} className="bg-blue-600 text-white shadow-sm">
              <Plus className="w-4 h-4 mr-2" /> Add Expense
            </Button>
          </div>

        </div>
      </Card>

      {/* Summary Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 border-l-4 border-red-500 flex justify-between items-center">
          <div>
            <p className="text-xs text-gray-500 uppercase font-semibold">Total Expenses ({selectedTag})</p>
            <h3 className="text-2xl font-bold text-red-500">{formatCurrency(totalAmount)}</h3>
          </div>
          <div className="p-3 bg-red-50 rounded-full font-bold text-red-600">
            <DollarSign className="w-6 h-6" />
          </div>
        </Card>
        {/* Add more summary cards here if needed */}
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600 font-medium border-b">
              <tr>
                {renderTableHeaders()}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredData.length > 0 ? (
                filteredData.map(item => renderRow(item))
              ) : (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    No records found for this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-lg font-bold text-gray-900">{editingId ? "Edit Expense" : "Add Expense"}</h2>
              <Button variant="ghost" onClick={closeModal}><X className="w-5 h-5" /></Button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <form id="expense-form" onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Category</label>
                  {/* Custom Input that acts like a ComboBox could be here, sticking to simple Select/Input for stability */}
                  <div className="flex gap-2">
                    <select
                      className="flex h-9 w-1/3 rounded-md border border-gray-300 bg-white px-3 text-sm"
                      value={['General', 'Vendor', 'Rent', 'Office', 'Travel'].includes(formData.category) ? formData.category : 'Other'}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, category: val === 'Other' ? '' : val });
                      }}
                    >
                      <option value="General">General</option>
                      <option value="Vendor">Vendor</option>
                      <option value="Rent">Rent</option>
                      <option value="Office">Office</option>
                      <option value="Travel">Travel</option>
                      <option value="Other">Other...</option>
                    </select>
                    <Input
                      placeholder="Custom Category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="flex-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Description</label>
                  <Input
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="e.g. Office Rent for Nov"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Amount</label>
                    <Input
                      type="number"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1">Date</label>
                    <Input
                      type="date"
                      value={formData.expense_date}
                      onChange={(e) => setFormData({ ...formData, expense_date: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Payee (Vendor/Employee)</label>
                  <Input
                    value={formData.vendor}
                    onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                    placeholder="e.g. Landlord Name"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 block mb-1">Payment Method</label>
                  <Select
                    value={formData.payment_method}
                    onChange={(val) => setFormData({ ...formData, payment_method: val })}
                    options={[
                      { value: "Cash", label: "Cash" },
                      { value: "Bank Transfer", label: "Bank Transfer" },
                      { value: "Cheque", label: "Cheque" },
                      { value: "UPI", label: "UPI" },
                    ]}
                  />
                </div>
              </form>
            </div>
            <div className="p-6 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
              <Button variant="outline" onClick={closeModal}>Cancel</Button>
              <Button type="submit" form="expense-form">Save Expense</Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}