export default function Card({ title, value, color = "bg-blue-500" }) {
  return (
    <div className={`p-4 rounded-xl text-white ${color}`}>
      <h3 className="text-sm">{title}</h3>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
