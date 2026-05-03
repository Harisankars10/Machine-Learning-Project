export default function HistoryTable({ history }) {
  const inrFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  const formatResult = (result) => {
    if (result?.predicted_price !== null && result?.predicted_price !== undefined) {
      return inrFormatter.format(result.predicted_price);
    }
    return result?.price_segment ?? "N/A";
  };

  return (
    <div className="glass overflow-x-auto rounded-2xl p-4">
      <h3 className="mb-3 text-lg font-semibold">Prediction History</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/20 text-left">
            <th className="p-2">Time</th>
            <th className="p-2">Model</th>
            <th className="p-2">Area</th>
            <th className="p-2">Bedrooms</th>
            <th className="p-2">Result</th>
          </tr>
        </thead>
        <tbody>
          {history?.slice().reverse().slice(0, 12).map((row, index) => (
            <tr key={`${row.timestamp}-${index}`} className="border-b border-white/10">
              <td className="p-2">{new Date(row.timestamp).toLocaleString()}</td>
              <td className="p-2">{row.model}</td>
              <td className="p-2">{row.input?.area}</td>
              <td className="p-2">{row.input?.bedrooms}</td>
              <td className="p-2">{formatResult(row.result)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
