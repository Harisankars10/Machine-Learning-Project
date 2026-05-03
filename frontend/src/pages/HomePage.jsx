import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function HomePage({ metrics, history }) {
  const navigate = useNavigate();
  const metricMap = metrics?.metrics || {};
  const bestAccuracy = Math.max(...Object.values(metricMap).map((value) => Number(value.accuracy || 0)), 0);
  const bestModel = metrics?.insights?.best_model || "randomforest";

  const stats = [
    { title: "Total Dataset Records", value: history?.length || 0, icon: "🗂️" },
    { title: "Algorithms Used", value: 4, icon: "⚙️" },
    { title: "Best Accuracy", value: `${bestAccuracy}%`, icon: "🎯" },
    { title: "Best Model", value: bestModel, icon: "🏆" },
  ];

  return (
    <div className="space-y-4">
      <motion.section
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-3xl bg-gradient-to-r from-violet-600/30 via-indigo-600/20 to-blue-600/30 p-8 shadow-2xl shadow-violet-900/20"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-bold">Welcome to House Price Predictor</h2>
            <p className="mt-3 max-w-3xl opacity-90">
              Premium AI-powered valuation platform with advanced machine learning, interactive analytics, and modern
              enterprise-grade UI.
            </p>
            <button
              onClick={() => navigate("/predict")}
              className="mt-4 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-5 py-2 font-semibold text-white transition hover:brightness-110"
            >
              Quick Start
            </button>
          </div>
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="grid h-24 w-24 place-items-center rounded-3xl bg-black/20 text-5xl"
          >
            🏠
          </motion.div>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((card) => (
          <div
            key={card.title}
            className="glass rounded-2xl bg-gradient-to-br from-fuchsia-500/15 to-cyan-500/10 p-4 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-900/30"
          >
            <p className="text-xl">{card.icon}</p>
            <p className="mt-2 text-sm uppercase tracking-wide text-slate-300">{card.title}</p>
            <p className="mt-1 text-2xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
