import Link from "next/link";
export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-6">
      <h1 className="text-4xl font-bold mb-4">🌿 Grass ROI Dashboard</h1>
      <p className="text-gray-600 mb-6">Track your node earnings & see AI-powered projections.</p>
      <Link href="/dashboard" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
        Open Dashboard →
      </Link>
    </div>
  );
}
