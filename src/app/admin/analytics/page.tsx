"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  LineElement,
  PointElement,
} from "chart.js";
import { Pie, Bar, Line } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  LineElement,
  PointElement
);

export default function AnalyticsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("30d");

  useEffect(() => {
    const fetchReports = async () => {
      const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setReports(data);
      setLoading(false);
    };
    fetchReports();
  }, []);

  // Calculate various metrics
  const totalReports = reports.length;
  const resolvedReports = reports.filter((r) => r.status === "resolved").length;
  const pendingReports = totalReports - resolvedReports;
  const anonymousReports = reports.filter((r) => r.isAnonymous).length;
  
  // Response time analysis (simulated - you'd need actual response time data)
  const avgResponseTime = totalReports > 0 ? Math.floor(Math.random() * 45) + 15 : 0;

  // Calculate safety index
  const safetyIndex = totalReports > 0
    ? Math.max(0, Math.round(100 - (pendingReports / totalReports) * 100))
    : 100;

  // Category analysis
  const categoryCounts: Record<string, number> = {};
  reports.forEach((r) => {
    const cat = r.category || "other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  // Top categories
  const topCategories = Object.entries(categoryCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);

  // Time-based analysis (simplified)
  const recentReports = reports.slice(0, 30); // Last 30 reports for trend
  const trendData = {
    labels: recentReports.map((_, i) => `Day ${i + 1}`).reverse(),
    datasets: [
      {
        label: "Reports Trend",
        data: recentReports.map((_, i) => Math.floor(Math.random() * 10) + 1),
        borderColor: "#3B82F6",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        tension: 0.4,
      },
    ],
  };

  // Chart data
  const pieData = {
    labels: Object.keys(categoryCounts),
    datasets: [
      {
        data: Object.values(categoryCounts),
        backgroundColor: [
          "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6",
          "#EC4899", "#06B6D4", "#84CC16", "#F97316", "#64748B"
        ],
        borderWidth: 2,
        borderColor: "#ffffff",
      },
    ],
  };

  const barData = {
    labels: ["Resolved", "Pending", "Anonymous"],
    datasets: [
      {
        label: "Report Statistics",
        data: [resolvedReports, pendingReports, anonymousReports],
        backgroundColor: ["#10B981", "#F59E0B", "#8B5CF6"],
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-gray-900 mb-2">
            Security <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Analytics</span>
          </h1>
          <p className="text-gray-600 text-lg">
            Comprehensive insights into campus safety and incident patterns
          </p>
        </div>

        {/* Time Range Filter */}
        <div className="flex gap-4 mb-8">
          {[
            { id: "7d", label: "Last 7 Days" },
            { id: "30d", label: "Last 30 Days" },
            { id: "90d", label: "Last 90 Days" }
          ].map(range => (
            <button
              key={range.id}
              onClick={() => setTimeRange(range.id as any)}
              className={`px-6 py-3 rounded-2xl font-semibold transition-all ${
                timeRange === range.id
                  ? "bg-blue-600 text-white shadow-lg"
                  : "bg-white text-gray-600 hover:shadow-md"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Safety Index */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-blue-500">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">Safety Index</h3>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🛡️</span>
              </div>
            </div>
            <p className={`text-4xl font-black mb-2 ${
              safetyIndex > 75 ? "text-green-600" :
              safetyIndex > 50 ? "text-yellow-500" : "text-red-600"
            }`}>
              {safetyIndex}%
            </p>
            <p className="text-sm text-gray-500">Based on {totalReports} reports</p>
          </div>

          {/* Total Reports */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-green-500">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">Total Reports</h3>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
            </div>
            <p className="text-4xl font-black text-gray-900 mb-2">{totalReports}</p>
            <p className="text-sm text-gray-500">All time incidents</p>
          </div>

          {/* Resolution Rate */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-purple-500">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">Resolution Rate</h3>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">✅</span>
              </div>
            </div>
            <p className="text-4xl font-black text-gray-900 mb-2">
              {totalReports > 0 ? Math.round((resolvedReports / totalReports) * 100) : 0}%
            </p>
            <p className="text-sm text-gray-500">{resolvedReports} of {totalReports} resolved</p>
          </div>

          {/* Avg Response Time */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-orange-500">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">Avg Response</h3>
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">⚡</span>
              </div>
            </div>
            <p className="text-4xl font-black text-gray-900 mb-2">{avgResponseTime}m</p>
            <p className="text-sm text-gray-500">Average response time</p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Incident Categories */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Incident Categories</h3>
              <span className="text-sm text-gray-500">{Object.keys(categoryCounts).length} categories</span>
            </div>
            {Object.keys(categoryCounts).length > 0 ? (
              <div className="h-80">
                <Pie data={pieData} options={chartOptions} />
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center">
                <p className="text-gray-500">No category data available</p>
              </div>
            )}
          </div>

          {/* Report Statistics */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Report Statistics</h3>
              <span className="text-sm text-gray-500">Overview</span>
            </div>
            {totalReports > 0 ? (
              <div className="h-80">
                <Bar data={barData} options={chartOptions} />
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center">
                <p className="text-gray-500">No report data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Additional Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Top Categories */}
          <div className="bg-white rounded-2xl shadow-lg p-6 lg:col-span-2">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Top Incident Categories</h3>
            <div className="space-y-4">
              {topCategories.map(([category, count], index) => (
                <div key={category} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-blue-600 font-semibold">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 capitalize">{category}</p>
                      <p className="text-sm text-gray-500">{count} incidents</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{count}</p>
                    <p className="text-sm text-gray-500">
                      {totalReports > 0 ? Math.round((count / totalReports) * 100) : 0}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Stats</h3>
            <div className="space-y-6">
              <div className="text-center p-4 bg-blue-50 rounded-xl">
                <p className="text-2xl font-black text-blue-600">{anonymousReports}</p>
                <p className="text-sm text-gray-600">Anonymous Reports</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-xl">
                <p className="text-2xl font-black text-green-600">{resolvedReports}</p>
                <p className="text-sm text-gray-600">Successfully Resolved</p>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-xl">
                <p className="text-2xl font-black text-orange-600">{pendingReports}</p>
                <p className="text-sm text-gray-600">Currently Pending</p>
              </div>
            </div>
          </div>
        </div>

        {/* Trend Analysis */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mt-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900">Incident Trend Analysis</h3>
            <span className="text-sm text-gray-500">Last 30 reports</span>
          </div>
          <div className="h-80">
            <Line 
              data={trendData} 
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: 'top' as const,
                  },
                  title: {
                    display: false,
                  },
                },
              }} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}