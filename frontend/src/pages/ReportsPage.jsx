import { useMemo, useState } from "react";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function ReportsPage({ history, onUploadDataset, onGenerateReport }) {
  const [dragOver, setDragOver] = useState(false);

  const summary = useMemo(() => {
    const rows = history || [];
    const avgPrice =
      rows
        .filter((item) => item?.result?.predicted_price)
        .reduce((sum, item) => sum + Number(item.result.predicted_price), 0) /
      Math.max(1, rows.filter((item) => item?.result?.predicted_price).length);
    return {
      totalReports: rows.length,
      avgPrice,
    };
  }, [history]);

  const handleFile = (file) => {
    if (!file) return;
    onUploadDataset?.(file);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Reports</h2>

      <div
        className={`glass rounded-3xl border-2 border-dashed p-8 text-center transition ${
          dragOver ? "border-cyan-400 bg-cyan-500/10" : "border-white/20"
        }`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          handleFile(event.dataTransfer.files?.[0]);
        }}
      >
        <p className="text-lg font-semibold">Upload CSV Dataset</p>
        <p className="mt-2 text-sm opacity-80">Drag and drop your dataset here or select a file.</p>
        <label className="mt-4 inline-block cursor-pointer rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 font-semibold">
          Choose File
          <input type="file" accept=".csv" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="glass rounded-2xl p-4">
          <p className="text-sm text-slate-300">Prediction Records</p>
          <p className="mt-1 text-2xl font-bold">{summary.totalReports}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-sm text-slate-300">Average Predicted Price</p>
          <p className="mt-1 text-2xl font-bold">{inrFormatter.format(summary.avgPrice || 0)}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-sm text-slate-300">Report Export</p>
          <button
            onClick={onGenerateReport}
            className="mt-2 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-500 px-4 py-2 font-semibold"
          >
            Download Report
          </button>
        </div>
      </div>
    </div>
  );
}
