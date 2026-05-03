import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { predictAllModels } from "../services/api";

const initialForm = {
  area: 2200,
  bedrooms: 3,
  bathrooms: 2,
  floors: 2,
  parking: 1,
  location: "suburban",
  "furnishing status": "semi-furnished",
  yearBuilt: 2016,
};
const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function PredictionPage({ onPredicted, metrics }) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const bestModel = metrics?.insights?.best_model || "randomforest";

  const recommendation = useMemo(() => {
    if (!result) return `Recommended model: ${bestModel}`;
    return `Prediction generated using all algorithms. Best model selected: ${result.model_name}.`;
  }, [result, bestModel]);

  const getAccuracyStroke = () => {
    if (!result?.model_accuracy) return 0;
    return Math.min(100, Math.max(0, Number(result.model_accuracy)));
  };

  const runPrediction = async () => {
    setLoading(true);
    setError("");
    try {
      const payload = { ...form };
      const response = await predictAllModels(payload);
      setResult(response);
      onPredicted?.();
    } catch (apiError) {
      setError(apiError?.response?.data?.error || "Prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-3xl p-6">
        <h2 className="text-2xl font-bold">Prediction Page</h2>
        <p className="mb-4 mt-1 text-sm opacity-80">Enter house features to get instant AI-powered pricing.</p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            { key: "area", label: "Area (sq ft)", icon: "📐", type: "number" },
            { key: "bedrooms", label: "Bedrooms", icon: "🛏️", type: "number" },
            { key: "bathrooms", label: "Bathrooms", icon: "🛁", type: "number" },
            { key: "floors", label: "Floors", icon: "🏢", type: "number" },
            { key: "parking", label: "Parking", icon: "🚗", type: "number" },
            { key: "yearBuilt", label: "Year Built", icon: "📅", type: "number" },
          ].map((field) => (
            <label key={field.key} className="relative text-sm">
              <span className="absolute left-3 top-3 opacity-60">{field.icon}</span>
              <input
                type={field.type}
                className="peer w-full rounded-xl border border-white/15 bg-black/20 px-10 pb-2 pt-6 outline-none transition focus:border-cyan-400"
                value={form[field.key]}
                onChange={(event) => setForm((prev) => ({ ...prev, [field.key]: Number(event.target.value) }))}
              />
              <span className="pointer-events-none absolute left-10 top-1 text-xs text-slate-300">{field.label}</span>
            </label>
          ))}

          <label className="relative text-sm">
            <span className="absolute left-3 top-3 opacity-60">📍</span>
            <select
              className="w-full rounded-xl border border-white/15 bg-black/20 px-10 pb-2 pt-6 outline-none transition focus:border-cyan-400"
              value={form.location}
              onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))}
            >
              <option value="suburban">Suburban</option>
              <option value="downtown">Downtown</option>
              <option value="rural">Rural</option>
              <option value="lakeview">Lakeview</option>
              <option value="uptown">Uptown</option>
            </select>
            <span className="pointer-events-none absolute left-10 top-1 text-xs text-slate-300">Location</span>
          </label>

          <label className="relative text-sm">
            <span className="absolute left-3 top-3 opacity-60">🛋️</span>
            <select
              className="w-full rounded-xl border border-white/15 bg-black/20 px-10 pb-2 pt-6 outline-none transition focus:border-cyan-400"
              value={form["furnishing status"]}
              onChange={(event) => setForm((prev) => ({ ...prev, "furnishing status": event.target.value }))}
            >
              <option value="unfurnished">Unfurnished</option>
              <option value="semi-furnished">Semi-Furnished</option>
              <option value="furnished">Furnished</option>
            </select>
            <span className="pointer-events-none absolute left-10 top-1 text-xs text-slate-300">Furnishing</span>
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 p-3 font-semibold"
            onClick={runPrediction}
            disabled={loading}
          >
            {loading ? "Predicting with all models..." : "Predict Price (Run All Algorithms)"}
          </motion.button>
          {loading && (
            <div className="flex items-center gap-2 text-sm text-cyan-300">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
              Running all algorithms...
            </div>
          )}
        </div>
      </div>

      {error && <div className="rounded-xl bg-red-500/20 p-3 text-red-200">{error}</div>}

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="glass rounded-2xl bg-gradient-to-br from-violet-500/30 to-violet-900/20 p-4">
              <p className="text-sm text-slate-300">Best Model</p>
              <p className="mt-2 font-semibold">{result.model_name}</p>
            </div>
            <div className="glass rounded-2xl bg-gradient-to-br from-cyan-500/30 to-blue-900/20 p-4">
              <p className="text-sm text-slate-300">Predicted Price</p>
              <p className="mt-2 text-2xl font-extrabold">
                {result.predicted_price ? inrFormatter.format(result.predicted_price) : "N/A"}
              </p>
            </div>
            <div className="glass rounded-2xl bg-gradient-to-br from-fuchsia-500/30 to-indigo-900/20 p-4">
              <p className="text-sm text-slate-300">Accuracy</p>
              <div className="mt-2 flex items-center gap-3">
                <svg viewBox="0 0 36 36" className="h-14 w-14">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="2.8"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831"
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="2.8"
                    strokeDasharray={`${getAccuracyStroke()}, 100`}
                  />
                  <text x="18" y="21" textAnchor="middle" className="fill-white text-[8px] font-semibold">
                    {Math.round(result.model_accuracy || 0)}%
                  </text>
                </svg>
              </div>
            </div>
            <div className="glass rounded-2xl bg-gradient-to-br from-emerald-500/30 to-teal-900/20 p-4">
              <p className="text-sm text-slate-300">Price Segment</p>
              <span className="mt-2 inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-semibold capitalize">
                {result.price_segment || "N/A"}
              </span>
            </div>
          </div>

          <div className="glass rounded-2xl bg-gradient-to-r from-violet-500/20 to-cyan-500/20 p-5">
            <p className="text-sm text-cyan-200">AI Insight</p>
            <p className="mt-2">{recommendation}</p>
          </div>

          {result.all_predictions && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                {Object.entries(result.all_predictions).map(([key, value]) => (
                <div key={key} className="glass rounded-2xl border border-white/10 bg-black/20 p-4 transition hover:-translate-y-1">
                  <p className="text-sm text-slate-300">{value.model_name}</p>
                  <p className="mt-2 font-semibold">
                    {value.predicted_price ? inrFormatter.format(value.predicted_price) : value.price_segment}
                  </p>
                  <p className="text-xs opacity-80">Accuracy: {value.model_accuracy}%</p>
                </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
