"use client";
import { useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import axios from "axios";

export default function Dashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true); setError("");
    try {
      const text = await file.text();
      const rows = text.split("\n").slice(1).filter(r => r.trim());
      const history = rows.map(r => {
        const [date, points, refs] = r.split(",");
        return { date: date.trim(), points_earned: parseFloat(points), referrals: parseInt(refs) || 0 };
      });

      const res = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/api/project`, { history, token_price: 0.05 });
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Upload failed. Check CSV format.");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold mb-6">📊 Earnings Projections</h1>
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <label className="block mb-2 font-medium">Upload CSV (format: date,points,referrals)</label>
        <input type="file" accept=".csv" onChange={e => setFile(e.target.files?.[0] || null)} className="mb-4" />
        <button onClick={handleUpload} disabled={loading || !file} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50">
          {loading ? "Calculating..." : "Generate Projections"}
        </button>
        {error && <p className="text-red-500 mt-2">{error}</p>}
      </div>

      {data && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-2">90-Day Forecast</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.projections}>
                <XAxis dataKey="ds" />
                <YAxis />
                <Tooltip formatter={(val: number) => `$${val.toFixed(2)}`} />
                <Legend />
                <Line type="monotone" dataKey="usd_estimate" stroke="#3b82f6" name="Projected" strokeWidth={2} />
                <Line type="monotone" dataKey="usd_lower" stroke="#10b981" strokeDasharray="5 5" name="Low Estimate" />
                <Line type="monotone" dataKey="usd_upper" stroke="#f59e0b" strokeDasharray="5 5" name="High Estimate" />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-800">💡 AI Insight</h3>
            <p className="text-blue-700">{data.ai_insight}</p>
          </div>
          <p className="text-xs text-gray-500">⚠️ Not financial advice. Crypto rewards change daily.</p>
        </div>
      )}
    </div>
  );
}
