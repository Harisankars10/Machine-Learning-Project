import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function PredictionChart({ data }) {
  if (!data?.length) return null;

  return (
    <div className="glass rounded-2xl p-4">
      <h3 className="mb-3 text-lg font-semibold">Model Comparison Chart</h3>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="model" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="accuracy" fill="#8b5cf6" />
            <Bar dataKey="rmse" fill="#06b6d4" />
            <Bar dataKey="mae" fill="#ec4899" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
