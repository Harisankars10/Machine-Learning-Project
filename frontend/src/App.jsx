import { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes } from "react-router-dom";
import { motion } from "framer-motion";
import { fetchHistory, fetchMetrics, generateReport, uploadDataset } from "./services/api";
import HomePage from "./pages/HomePage";
import PredictionPage from "./pages/PredictionPage";
import DashboardPage from "./pages/DashboardPage";
import ModelsPage from "./pages/ModelsPage";
import ReportsPage from "./pages/ReportsPage";

const nav = [
  { path: "/", label: "Home", icon: "🏠" },
  { path: "/predict", label: "Prediction", icon: "🧠" },
  { path: "/analytics", label: "Analytics", icon: "📊" },
  { path: "/models", label: "About Models", icon: "🧪" },
  { path: "/reports", label: "Reports", icon: "📁" },
];

function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [metrics, setMetrics] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState("");

  const pageClass = useMemo(
    () =>
      darkMode
        ? "min-h-screen bg-slate-950 text-slate-100"
        : "light-premium min-h-screen bg-slate-50 text-slate-800",
    [darkMode]
  );

  const topModel = useMemo(() => {
    if (!metrics?.metrics) return { model: "N/A", accuracy: 0 };
    const candidates = Object.values(metrics.metrics).filter((item) => item.accuracy !== null);
    return candidates.reduce((best, current) => (current.accuracy > best.accuracy ? current : best), candidates[0]);
  }, [metrics]);

  const loadData = async () => {
    try {
      const [metricResponse, historyResponse] = await Promise.all([fetchMetrics(), fetchHistory()]);
      setMetrics(metricResponse);
      setHistory(historyResponse);
    } catch (error) {
      setStatus("Unable to load metrics/history. Make sure backend is running.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onGenerateReport = async () => {
    try {
      const response = await generateReport();
      setStatus(`Report generated with ${response.records} records.`);
    } catch (error) {
      setStatus("Report generation failed.");
    }
  };

  const onUploadDataset = async (file) => {
    if (!file) return;
    try {
      const result = await uploadDataset(file);
      setStatus(result.message);
    } catch (error) {
      setStatus(error?.response?.data?.error || "Dataset upload failed.");
    }
  };

  const refreshHistory = async () => {
    try {
      setHistory(await fetchHistory());
    } catch {
      // Keep UI stable if history refresh fails.
    }
  };

  return (
    <div className={pageClass}>
      <header
        className={`sticky top-0 z-20 border-b shadow-lg ${
          darkMode
            ? "border-white/10 bg-gradient-to-r from-violet-700 via-purple-700 to-blue-600"
            : "border-slate-200/80 bg-white/90 backdrop-blur"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
          <h1 className={`text-lg font-bold md:text-2xl ${darkMode ? "text-white" : "text-slate-900"}`}>
            House Price Predictor
          </h1>
          <div className="flex items-center gap-2">
            <button
              className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                darkMode
                  ? "bg-white/20 text-white hover:bg-white/30"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
              onClick={() => setDarkMode((value) => !value)}
            >
              {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
            <button
              className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                darkMode
                  ? "bg-cyan-500/80 text-white hover:bg-cyan-400"
                  : "bg-gradient-to-r from-violet-500 to-cyan-500 text-white shadow-md hover:brightness-105"
              }`}
              onClick={onGenerateReport}
            >
              Download Report
            </button>
            <div
              className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${
                darkMode
                  ? "border border-white/20 bg-white/20 text-white"
                  : "border border-violet-200 bg-violet-50 text-violet-700"
              }`}
            >
              HS
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 p-4 md:grid-cols-[250px_1fr] md:p-6">
        <aside
          className={`rounded-3xl p-4 shadow-2xl ${
            darkMode
              ? "glass shadow-violet-900/20"
              : "border border-slate-200 bg-white/90 shadow-slate-200/80"
          }`}
        >
          <p className={`mb-3 text-xs uppercase tracking-widest ${darkMode ? "text-violet-300" : "text-violet-600"}`}>
            Navigation
          </p>
          <div className="space-y-2">
            {nav.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                    darkMode
                      ? isActive
                        ? "border-cyan-400/60 bg-gradient-to-r from-violet-500/30 to-cyan-500/30"
                        : "border-white/10 bg-white/5 hover:bg-white/10"
                      : isActive
                        ? "border-violet-300 bg-gradient-to-r from-violet-100 to-cyan-100 text-violet-800"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`
                }
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>

          <div
            className={`mt-4 rounded-xl border p-3 text-xs ${
              darkMode ? "border-white/10 bg-black/20 text-slate-300" : "border-cyan-100 bg-cyan-50 text-slate-700"
            }`}
          >
            <p className={`font-semibold ${darkMode ? "text-cyan-300" : "text-cyan-700"}`}>Best Model</p>
            <p className="mt-1">{topModel?.model || "N/A"}</p>
            <p>Accuracy: {topModel?.accuracy || 0}%</p>
          </div>
          {status && <p className={`mt-3 text-xs ${darkMode ? "text-cyan-300" : "text-cyan-700"}`}>{status}</p>}
        </aside>

        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-4"
        >
          <Routes>
            <Route path="/" element={<HomePage metrics={metrics} history={history} />} />
            <Route path="/predict" element={<PredictionPage onPredicted={refreshHistory} metrics={metrics} />} />
            <Route path="/analytics" element={<DashboardPage metrics={metrics} history={history} />} />
            <Route path="/models" element={<ModelsPage metrics={metrics} />} />
            <Route
              path="/reports"
              element={<ReportsPage history={history} onUploadDataset={onUploadDataset} onGenerateReport={onGenerateReport} />}
            />
          </Routes>
        </motion.main>
      </div>
    </div>
  );
}

export default App;
