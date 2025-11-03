import { Bar } from "react-chartjs-2";

export default function ChartCard({ title, data }) {
  return (
    <div className="bg-white p-4 rounded-xl shadow">
      <h2 className="text-lg font-semibold mb-3">{title}</h2>
      <Bar data={data} />
    </div>
  );
}
