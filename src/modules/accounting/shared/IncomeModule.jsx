import React, { useState, useEffect } from "react";
import {
  Plus,
  DollarSign,
  TrendingUp,
  CreditCard,
  Edit,
  Trash2,
  X,
  Clock,
  CheckCircle
} from "lucide-react";
// Correct relative import path to src/firebase.js
import { db } from "/src/firebase/config";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  orderBy,
  query,
  serverTimestamp
} from "firebase/firestore";
import { toast } from "sonner";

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

const Label = ({ children, className = "" }) => (
  <label className={`text-sm font-medium leading-none mb-1.5 block text-gray-700 ${className}`}>
    {children}
  </label>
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
    <div className="absolute right-3 top-2.5 pointer-events-none opacity-50">
       <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m1 1 4 4 4-4"/></svg>
    </div>
  </div>
);

const Card = ({ children, className = "" }) => (
  <div className={`rounded-xl shadow-sm border ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, className = "" }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${className}`}>
    {children}
  </span>
);

// --- Main Component ---

const incomeSources = [
  { value: "Sales Revenue", label: "Sales Revenue" },
  { value: "Service Income", label: "Service Income" },
  { value: "Consulting", label: "Consulting" },
  { value: "Investment Returns", label: "Investment Returns" },
  { value: "Rental Income", label: "Rental Income" },
  { value: "Interest", label: "Interest" },
  { value: "Dividends", label: "Dividends" },
  { value: "Grants", label: "Grants" },
  { value: "Other", label: "Other" },
];

const paymentMethods = [
  { value: "Cash", label: "Cash" },
  { value: "Credit Card", label: "Credit Card" },
  { value: "Debit Card", label: "Debit Card" },
  { value: "Bank Transfer", label: "Bank Transfer" },
  { value: "UPI", label: "UPI" },
  { value: "Cheque", label: "Cheque" },
  { value: "Wire Transfer", label: "Wire Transfer" },
];

export default function IncomeModule() {
  const [incomes, setIncomes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
  
  const [newIncome, setNewIncome] = useState({
    source: "",
    description: "",
    amount: "",
    income_date: new Date().toISOString().split("T")[0],
    payment_method: "",
    reference_number: "",
    tax_amount: 0,
    status: "received",
  });

  useEffect(() => {
    fetchIncomes();
  }, []);

  const fetchIncomes = async () => {
    setIsLoading(true);
    try {
      const q = query(collection(db, "income"), orderBy("income_date", "desc"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setIncomes(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load income records");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveIncome = async (e) => {
    e.preventDefault();
    try {
      const incomeData = { 
        ...newIncome,
        amount: Number(newIncome.amount),
        updatedAt: serverTimestamp()
      };

      if (editingIncome?.id) {
        await updateDoc(doc(db, "income", editingIncome.id), incomeData);
        toast.success("Income updated successfully");
      } else {
        await addDoc(collection(db, "income"), {
             ...incomeData,
             createdAt: serverTimestamp()
        });
        toast.success("Income added successfully");
      }

      setShowAddModal(false);
      setEditingIncome(null);
      resetForm();
      fetchIncomes();
    } catch (error) {
      console.error(error);
      toast.error("Failed to save income");
    }
  };

  const handleDeleteIncome = async (id) => {
    if(!window.confirm("Delete this income record?")) return;
    try {
      await deleteDoc(doc(db, "income", id));
      toast.success("Income deleted successfully");
      fetchIncomes();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete income");
    }
  };

  const resetForm = () => {
    setNewIncome({
      source: "",
      description: "",
      amount: "",
      income_date: new Date().toISOString().split("T")[0],
      payment_method: "",
      reference_number: "",
      tax_amount: 0,
      status: "received",
    });
  };

  const handleEdit = (income) => {
    setEditingIncome(income);
    setNewIncome(income);
    setShowAddModal(true);
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount || 0);

  const getStatusColor = (status) => {
      switch(status) {
          case 'received': return "bg-green-50 text-green-700 border-green-200";
          case 'pending': return "bg-yellow-50 text-yellow-700 border-yellow-200";
          case 'partial': return "bg-blue-50 text-blue-700 border-blue-200";
          default: return "bg-gray-100 text-gray-700 border-gray-200";
      }
  };

  // 🔹 Summary Stats
  const totalIncome = incomes.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
  const receivedAmount = incomes
    .filter((i) => i.status === "received")
    .reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
  const pendingAmount = incomes
    .filter((i) => i.status === "pending")
    .reduce((sum, i) => sum + (Number(i.amount) || 0), 0);

  return (
    <div className="space-y-6 p-1">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">Income Records</h2>
        <Button 
            onClick={() => {
                resetForm();
                setEditingIncome(null);
                setShowAddModal(true);
            }} 
            className="bg-blue-600 text-white shadow-sm"
        >
            <Plus className="h-4 w-4 mr-2" /> Add Income
        </Button>
      </div>

      {/* COLORFUL ANALYTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <Card className="p-5 border-l-4 border-green-500 bg-blue-50">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Income</p>
              <h3 className="text-2xl font-bold text-green-700 mt-1">{formatCurrency(totalIncome)}</h3>
            </div>
            <div className="p-2 bg-blue-100 rounded-full text-green-600">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
        </Card>

        {/* <Card className="p-5 border-l-4 border-green-500 bg-green-50">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Received</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(receivedAmount)}</h3>
            </div>
            <div className="p-2 bg-green-100 rounded-full text-green-600">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
        </Card> */}

        {/* <Card className="p-5 border-l-4 border-yellow-500 bg-yellow-50">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Pending</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(pendingAmount)}</h3>
            </div>
            <div className="p-2 bg-yellow-100 rounded-full text-yellow-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </Card> */}

      </div>

      {/* Income Table */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="text-center py-10 text-gray-500">Loading income records...</div>
        ) : incomes.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <TrendingUp className="h-10 w-10 mx-auto mb-3 opacity-20" />
            <p>No income records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 border-b">
                    <tr>
                        <th className="px-6 py-3 font-medium">Date</th>
                        <th className="px-6 py-3 font-medium">Description</th>
                        <th className="px-6 py-3 font-medium">Source</th>
                        <th className="px-6 py-3 font-medium">Ref #</th>
                        <th className="px-6 py-3 font-medium text-right">Amount</th>
                        <th className="px-6 py-3 font-medium text-center">Status</th>
                        <th className="px-6 py-3 font-medium text-center">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {incomes.map((i) => (
                        <tr key={i.id} className="hover:bg-gray-50 transition">
                            <td className="px-6 py-3 text-gray-600 whitespace-nowrap">
                                {i.income_date ? new Date(i.income_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'}
                            </td>
                            <td className="px-6 py-3 font-medium text-gray-900">{i.description}</td>
                            <td className="px-6 py-3 text-gray-500">{i.source}</td>
                            <td className="px-6 py-3 font-mono text-xs text-gray-500">{i.reference_number || '-'}</td>
                            <td className="px-6 py-3 text-right font-bold text-green-700">{formatCurrency(i.amount)}</td>
                            <td className="px-6 py-3 text-center">
                                <Badge className={getStatusColor(i.status)}>{i.status}</Badge>
                            </td>
                            <td className="px-6 py-3 text-center flex justify-center gap-2">
                                <Button variant="ghost" size="icon" onClick={() => handleEdit(i)}>
                                    <Edit className="w-4 h-4 text-blue-600" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDeleteIncome(i.id)}>
                                    <Trash2 className="w-4 h-4 text-red-600" />
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">{editingIncome ? "Edit Income" : "Add New Income"}</h2>
                    <Button variant="ghost" size="icon" onClick={() => setShowAddModal(false)}>
                        <X className="w-5 h-5" />
                    </Button>
                </div>
                
                <div className="p-6 overflow-y-auto space-y-4">
                    <form id="income-form" onSubmit={handleSaveIncome} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Source</Label>
                                <Select 
                                    value={newIncome.source} 
                                    onChange={val => setNewIncome({...newIncome, source: val})} 
                                    options={incomeSources} 
                                    placeholder="Select Source"
                                />
                            </div>
                            <div>
                                <Label>Payment Method</Label>
                                <Select 
                                    value={newIncome.payment_method} 
                                    onChange={val => setNewIncome({...newIncome, payment_method: val})} 
                                    options={paymentMethods} 
                                    placeholder="Select Method"
                                />
                            </div>
                        </div>

                        <div>
                            <Label>Description</Label>
                            <input 
                                className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={newIncome.description}
                                onChange={e => setNewIncome({...newIncome, description: e.target.value})}
                                placeholder="e.g. Project Payment"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Reference No.</Label>
                                <Input 
                                    value={newIncome.reference_number} 
                                    onChange={e => setNewIncome({...newIncome, reference_number: e.target.value})} 
                                    placeholder="Txn ID"
                                />
                            </div>
                            <div>
                                <Label>Date</Label>
                                <Input 
                                    type="date" 
                                    value={newIncome.income_date} 
                                    onChange={e => setNewIncome({...newIncome, income_date: e.target.value})} 
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Amount</Label>
                                <Input 
                                    type="number" 
                                    value={newIncome.amount} 
                                    onChange={e => setNewIncome({...newIncome, amount: e.target.value})} 
                                    placeholder="0.00"
                                />
                            </div>
                            <div>
                                <Label>Status</Label>
                                <Select 
                                    value={newIncome.status} 
                                    onChange={val => setNewIncome({...newIncome, status: val})} 
                                    options={[
                                        {value: "received", label: "Received"},
                                        {value: "pending", label: "Pending"},
                                        {value: "partial", label: "Partial"},
                                    ]} 
                                />
                            </div>
                        </div>
                    </form>
                </div>

                <div className="p-6 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
                    <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
                    <Button type="submit" form="income-form" className="bg-blue-600 text-white hover:bg-blue-700">
                        {editingIncome ? "Update Income" : "Add Income"}
                    </Button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}