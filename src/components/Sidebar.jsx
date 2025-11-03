import { Link, useLocation } from "react-router-dom";
import { Home,  IdCardLanyard, Users, DollarSign, Flag, Settings  } from "lucide-react";


const links = [
  { to: "/dashboard", label: "Dashboard", icon: <Home size={18} /> },
  { to: "/customers", label: "Customers", icon:<Users size={18} /> },
  { to: "/employees", label: "Employees", icon: <IdCardLanyard size={18} />},
  { to: "/expense", label: "Expense", icon: <DollarSign size={18} /> },
  { to: "/billing", label: "Billing", icon: <DollarSign size={18} /> },
  { to: "/reports", label: "Reports", icon: <Flag size={18} />  },
  { to: "/settings", label: "Settings", icon: <Settings size={18} /> },
  { to: "/products", label: "Products", icon: <Home size={18} /> },
];

export default function Sidebar() {
  const location = useLocation();
  return (
    <aside className="w-56 bg-gray-800 text-gray-100 min-h-screen p-4">
      <h2 className="text-xl font-bold mb-4 text-center">Admin Panel</h2>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.to}>
            <Link
              to={l.to}
              className={`block px-3 py-2 rounded-md hover:bg-gray-700 ${
                location.pathname === l.to ? "bg-gray-700" : ""
              }`}
            >
              <div className="flex gap-1">
                {l.icon}
              {l.label}
              </div>
              
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
