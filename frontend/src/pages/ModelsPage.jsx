export default function ModelsPage({ metrics }) {
  const modelData = metrics?.metrics || {};
  const cards = [
    {
      key: "linear",
      title: "Linear Regression",
      icon: "📈",
      description: "Fast baseline model that learns linear relation between features and price.",
      useCase: "Useful for interpretable pricing trends and baseline benchmarking.",
    },
    {
      key: "decisiontree",
      title: "Decision Tree",
      icon: "🌳",
      description: "Rule-based tree model that captures non-linear behavior in pricing.",
      useCase: "Good for segmented market rules and explainable branching logic.",
    },
    {
      key: "randomforest",
      title: "Random Forest",
      icon: "🌲",
      description: "Ensemble of many trees for robust and high-accuracy predictions.",
      useCase: "Best general-purpose model for production house valuation.",
    },
    {
      key: "logistic",
      title: "Logistic Regression",
      icon: "🧮",
      description: "Classification model for low, medium, and high price segments.",
      useCase: "Great for budget band estimation and pre-qualification pipelines.",
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">About Models</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {cards.map((card) => (
          <div
            key={card.key}
            className="model-card glass rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/10 p-5 transition hover:-translate-y-1 hover:shadow-xl"
          >
            <p className="text-2xl">{card.icon}</p>
            <h3 className="mt-2 text-xl font-semibold">{card.title}</h3>
            <p className="mt-2 text-sm opacity-90">{card.description}</p>
            <p className="model-usecase mt-2 text-sm text-cyan-200">Use case: {card.useCase}</p>
            <div className="mt-3 space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span>Accuracy</span>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-semibold text-emerald-300">
                  {modelData?.[card.key]?.accuracy ?? 0}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/15">
                <div
                  className="h-2 rounded-full bg-gradient-to-r from-violet-400 to-cyan-400"
                  style={{ width: `${Math.max(2, Number(modelData?.[card.key]?.accuracy ?? 0))}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
