import React, { useState, useEffect } from "react";
import {
  Plus,
  Users,
  DollarSign,
  Calendar,
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  Briefcase,
  X,
  Save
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

const paymentMethods = [
  { value: "Bank Transfer", label: "Bank Transfer" },
  { value: "Cash", label: "Cash" },
  { value: "Cheque", label: "Cheque" },
  { value: "UPI", label: "UPI" },
  { value: "Wire Transfer", label: "Wire Transfer" },
];

export default function SalaryModule() {
  const [salaries, setSalaries] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSalary, setEditingSalary] = useState(null);

  const [newSalary, setNewSalary] = useState({
    employee_id: "",
    employee_name: "",
    position: "",
    basic_salary: 0,
    allowances: 0,
    deductions: 0,
    net_salary: 0,
    pay_period_start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
    pay_period_end: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split("T")[0],
    payment_method: "Bank Transfer",
    status: "pending",
  });

  useEffect(() => {
    fetchSalaries();
    fetchEmployees();
  }, []);

  const fetchSalaries = async () => {
    setIsLoading(true);
    try {
      const q = query(collection(db, "salaries"), orderBy("pay_period_start", "desc"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setSalaries(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load salary records");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const snapshot = await getDocs(collection(db, "employees"));
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setEmployees(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load employees");
    }
  };

  // Auto calculate Net Salary
  useEffect(() => {
    const netSalary =
      parseFloat(newSalary.basic_salary || 0) +
      parseFloat(newSalary.allowances || 0) -
      parseFloat(newSalary.deductions || 0);
    setNewSalary((prev) => ({ ...prev, net_salary: netSalary }));
  }, [newSalary.basic_salary, newSalary.allowances, newSalary.deductions]);

  const handleSaveSalary = async (e) => {
    e.preventDefault();
    try {
      const salaryData = { ...newSalary, updatedAt: serverTimestamp() };

      if (editingSalary?.id) {
        await updateDoc(doc(db, "salaries", editingSalary.id), salaryData);
        toast.success("Salary updated successfully");
      } else {
        await addDoc(collection(db, "salaries"), { ...salaryData, createdAt: serverTimestamp() });
        toast.success("Salary added successfully");
      }

      setShowAddModal(false);
      setEditingSalary(null);
      resetForm();
      fetchSalaries();
    } catch (error) {
      console.error(error);
      toast.error("Failed to save salary");
    }
  };

  const handleDeleteSalary = async (id) => {
    if(!window.confirm("Delete this salary record?")) return;
    try {
      await deleteDoc(doc(db, "salaries", id));
      toast.success("Salary deleted successfully");
      fetchSalaries();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete salary");
    }
  };

  const resetForm = () => {
    setNewSalary({
      employee_id: "",
      employee_name: "",
      position: "",
      basic_salary: 0,
      allowances: 0,
      deductions: 0,
      net_salary: 0,
      pay_period_start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0],
      pay_period_end: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split("T")[0],
      payment_method: "Bank Transfer",
      status: "pending",
    });
  };

  const handleEdit = (salary) => {
    setEditingSalary(salary);
    setNewSalary(salary);
    setShowAddModal(true);
  };

  const handleSelectEmployee = (empId) => {
    const emp = employees.find((e) => e.employeeId === empId);
    if (emp) {
      setNewSalary((prev) => ({
        ...prev,
        employee_id: emp.employeeId,
        employee_name: emp.fullName,
        position: emp.position || "", // Ensure position exists in employee record or handle default
      }));
    }
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount || 0);

  const getStatusColor = (status) => {
      switch(status) {
          case 'paid': return "bg-green-50 text-green-700 border-green-200";
          case 'pending': return "bg-yellow-50 text-yellow-700 border-yellow-200";
          default: return "bg-gray-100 text-gray-700 border-gray-200";
      }
  };

  // 🔹 Summary Stats
  const totalSalaryPaid = salaries
    .filter((s) => s.status === "paid")
    .reduce((sum, s) => sum + (Number(s.net_salary) || 0), 0);
  
  const pendingCount = salaries.filter((s) => s.status === "pending").length;
  
  const thisMonthSalaries = salaries
    .filter((s) => {
        if(!s.pay_period_start) return false;
        const d = new Date(s.pay_period_start);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, s) => sum + (Number(s.net_salary) || 0), 0);

  return (
    <div className="space-y-6 p-1">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-800">Salary Records</h2>
        <Button 
            onClick={() => {
                resetForm();
                setEditingSalary(null);
                setShowAddModal(true);
            }} 
            className="bg-blue-600 text-white shadow-sm"
        >
            <Plus className="h-4 w-4 mr-2" /> Add Salary
        </Button>
      </div>

      {/* COLORFUL ANALYTICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <Card className="p-5 border-l-4 border-green-500 bg-green-50">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Paid</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(totalSalaryPaid)}</h3>
            </div>
            <div className="p-2 bg-green-100 rounded-full text-green-600">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-5 border-l-4 border-blue-500 bg-blue-50">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">This Month</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(thisMonthSalaries)}</h3>
            </div>
            <div className="p-2 bg-blue-100 rounded-full text-blue-600">
              <Briefcase className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-5 border-l-4 border-yellow-500 bg-yellow-50 ">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Pending Records</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{pendingCount}</h3>
            </div>
            <div className="p-2 bg-yellow-100 rounded-full text-yellow-600">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </Card>

      </div>

      {/* Salary Table */}
      <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="text-center py-10 text-gray-500">Loading salary records...</div>
        ) : salaries.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Users className="h-10 w-10 mx-auto mb-3 opacity-20" />
            <p>No salary records found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600 border-b">
                    <tr>
                        <th className="px-6 py-3 font-medium">Employee</th>
                        <th className="px-6 py-3 font-medium">Position</th>
                        <th className="px-6 py-3 font-medium">Basic Salary</th>
                        <th className="px-6 py-3 font-medium">Net Salary</th>
                        <th className="px-6 py-3 font-medium text-center">Status</th>
                        <th className="px-6 py-3 font-medium text-center">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {salaries.map((s) => (
                        <tr key={s.id} className="hover:bg-gray-50 transition">
                            <td className="px-6 py-3">
                                <div>
                                    <div className="font-medium text-gray-900">{s.employee_name}</div>
                                    <div className="text-xs text-gray-500">{s.employee_id}</div>
                                </div>
                            </td>
                            <td className="px-6 py-3 text-gray-600">{s.position || '-'}</td>
                            <td className="px-6 py-3 text-gray-600">{formatCurrency(s.basic_salary)}</td>
                            <td className="px-6 py-3 font-bold text-green-700">{formatCurrency(s.net_salary)}</td>
                            <td className="px-6 py-3 text-center">
                                <Badge className={getStatusColor(s.status)}>{s.status}</Badge>
                            </td>
                            <td className="px-6 py-3 text-center flex justify-center gap-2">
                                <Button variant="ghost" size="icon" onClick={() => handleEdit(s)}>
                                    <Edit className="w-4 h-4 text-blue-600" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDeleteSalary(s.id)}>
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
            <div className="bg-white w-full max-w-3xl rounded-xl shadow-2xl flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-800">{editingSalary ? "Edit Salary" : "Add New Salary"}</h2>
                    <Button variant="ghost" size="icon" onClick={() => setShowAddModal(false)}>
                        <X className="w-5 h-5" />
                    </Button>
                </div>
                
                <div className="p-6 overflow-y-auto space-y-4">
                    <form id="salary-form" onSubmit={handleSaveSalary} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label>Select Employee</Label>
                                <Select 
                                    value={newSalary.employee_id} 
                                    onChange={val => handleSelectEmployee(val)} 
                                    options={employees.map(emp => ({ value: emp.employeeId, label: `${emp.fullName} (${emp.employeeId})` }))} 
                                    placeholder="Choose employee..."
                                />
                            </div>
                            <div>
                                <Label>Employee Name</Label>
                                <Input value={newSalary.employee_name} disabled className="bg-gray-50" />
                            </div>
                        </div>

                        <div>
                            <Label>Position</Label>
                            <Input value={newSalary.position} onChange={e => setNewSalary({...newSalary, position: e.target.value})} />
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label>Basic Salary</Label>
                                <Input type="number" value={newSalary.basic_salary} onChange={e => setNewSalary({...newSalary, basic_salary: e.target.value})} />
                            </div>
                            <div>
                                <Label>Allowances</Label>
                                <Input type="number" value={newSalary.allowances} onChange={e => setNewSalary({...newSalary, allowances: e.target.value})} />
                            </div>
                            <div>
                                <Label>Deductions</Label>
                                <Input type="number" value={newSalary.deductions} onChange={e => setNewSalary({...newSalary, deductions: e.target.value})} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Net Salary</Label>
                                <Input value={newSalary.net_salary} disabled className="bg-gray-50 font-bold" />
                            </div>
                            <div>
                                <Label>Payment Method</Label>
                                <Select 
                                    value={newSalary.payment_method} 
                                    onChange={val => setNewSalary({...newSalary, payment_method: val})} 
                                    options={paymentMethods} 
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Pay Period Start</Label>
                                <Input type="date" value={newSalary.pay_period_start} onChange={e => setNewSalary({...newSalary, pay_period_start: e.target.value})} />
                            </div>
                            <div>
                                <Label>Status</Label>
                                <Select 
                                    value={newSalary.status} 
                                    onChange={val => setNewSalary({...newSalary, status: val})} 
                                    options={[
                                        {value: "paid", label: "Paid"},
                                        {value: "pending", label: "Pending"},
                                    ]} 
                                />
                            </div>
                        </div>
                    </form>
                </div>

                <div className="p-6 border-t bg-gray-50 rounded-b-xl flex justify-end gap-3">
                    <Button variant="outline" onClick={() => setShowAddModal(false)}>Cancel</Button>
                    <Button type="submit" form="salary-form" className="bg-blue-600 text-white hover:bg-blue-700 shadow-md">
                        {editingSalary ? "Update Salary" : "Add Salary"}
                    </Button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}