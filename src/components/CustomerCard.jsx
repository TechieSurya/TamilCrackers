// src/components/CustomerCard.jsx
export default function CustomerCard({ label, value, icon, color = "blue" }) {
  const colorMap = {
    blue: "text-blue-600 bg-blue-50",
    green: "text-green-600 bg-green-50",
    yellow: "text-yellow-600 bg-yellow-50",
    red: "text-red-600 bg-red-50",
  };

  return (
    <div className={`p-4 rounded-xl shadow-sm border bg-white hover:shadow-md transition`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <h2 className="text-2xl font-semibold mt-1">{value}</h2>
        </div>
        <div className={`w-10 h-10 flex items-center justify-center rounded-full ${colorMap[color]}`}>
          <span className="text-xl">{icon}</span>
        </div>
      </div>
    </div>
  );
}
