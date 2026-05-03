export default function MetricCards({ metrics }) {
  if (!metrics?.metrics) return null;

  const cards = Object.values(metrics.metrics);
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((item) => (
        <div
          key={item.model}
          className="glass rounded-2xl bg-gradient-to-br from-violet-500/30 to-cyan-500/20 p-4"
        >
          <p className="text-sm text-violet-200">{item.model}</p>
          <p className="mt-2 text-2xl font-bold">{item.accuracy ?? "-"}%</p>
          <p className="text-xs opacity-80">Accuracy</p>
          <p className="mt-2 text-sm">RMSE: {item.rmse ?? "N/A"}</p>
          <p className="text-sm">R2: {item.r2 ?? "N/A"}</p>
        </div>
      ))}
    </div>
  );
}
