"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { useRouter } from "next/navigation";

// ✅ Add this interface to fix TypeScript errors
interface DashboardReport {
  id: string;
  category: string;
  status?: string;
  fileUrls?: string[];
  createdAt: Date;
  description?: string;
  isAnonymous?: boolean;
  studentId?: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [reports, setReports] = useState<DashboardReport[]>([]); // ✅ Use the interface
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    inProgress: 0,
    resolved: 0,
    critical: 0,
    withMedia: 0
  });

  useEffect(() => {
    const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ 
        id: doc.id, 
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      })) as DashboardReport[]; // ✅ Type assertion
      
      setReports(data);
      
      // ✅ Calculate stats - no more red underlines!
      const newStats = {
        total: data.length,
        new: data.filter(r => r.status === "new").length,
        inProgress: data.filter(r => r.status === "in-progress").length,
        resolved: data.filter(r => r.status === "resolved").length,
        critical: data.filter(r => r.category === "assault" || r.category === "fire" || r.category === "theft").length,
        withMedia: data.filter(r => r.fileUrls && r.fileUrls.length > 0).length
      };
      
      setStats(newStats);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getCriticalReports = () => {
    return reports
      .filter(r => r.status === "new" && (r.category === "assault" || r.category === "fire"))
      .slice(0, 5);
  };

  const getRecentReports = () => {
    return reports.slice(0, 5);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-6">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-gray-900 mb-2">
            Security <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Command Center</span>
          </h1>
          <p className="text-gray-600 text-lg">
            Real-time overview of campus security status
          </p>
          <div className="flex items-center gap-3 mt-4 p-4 bg-green-50 rounded-2xl border border-green-200 max-w-md">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="font-semibold text-green-800">SYSTEM OPERATIONAL</span>
            </div>
            <span className="text-green-700 text-sm">All systems normal</span>
          </div>
        </div>

        {/* Quick Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          <div 
            onClick={() => router.push('/admin/livefeed?filter=new')}
            className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-yellow-500 cursor-pointer hover:shadow-xl transition-all"
          >
            <div className="text-2xl font-bold text-gray-900 mb-1">{stats.new}</div>
            <div className="text-gray-600 text-sm">New Reports</div>
            <div className="text-yellow-600 text-xs mt-2">Requires attention</div>
          </div>
          
          <div 
            onClick={() => router.push('/admin/livefeed?filter=in-progress')}
            className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-blue-500 cursor-pointer hover:shadow-xl transition-all"
          >
            <div className="text-2xl font-bold text-gray-900 mb-1">{stats.inProgress}</div>
            <div className="text-gray-600 text-sm">In Progress</div>
            <div className="text-blue-600 text-xs mt-2">Being handled</div>
          </div>

          <div 
            onClick={() => router.push('/admin/livefeed')}
            className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-gray-500 cursor-pointer hover:shadow-xl transition-all"
          >
            <div className="text-2xl font-bold text-gray-900 mb-1">{stats.total}</div>
            <div className="text-gray-600 text-sm">Total Today</div>
            <div className="text-gray-600 text-xs mt-2">All incidents</div>
          </div>

          <div 
            onClick={() => router.push('/admin/livefeed')}
            className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-red-500 cursor-pointer hover:shadow-xl transition-all"
          >
            <div className="text-2xl font-bold text-gray-900 mb-1">{stats.critical}</div>
            <div className="text-gray-600 text-sm">Critical</div>
            <div className="text-red-600 text-xs mt-2">High priority</div>
          </div>

          <div 
            onClick={() => router.push('/admin/livefeed?filter=with-media')}
            className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-purple-500 cursor-pointer hover:shadow-xl transition-all"
          >
            <div className="text-2xl font-bold text-gray-900 mb-1">{stats.withMedia}</div>
            <div className="text-gray-600 text-sm">With Evidence</div>
            <div className="text-purple-600 text-xs mt-2">Media attached</div>
          </div>

          <div 
            onClick={() => router.push('/admin/analytics')}
            className="bg-white rounded-2xl p-6 shadow-lg border-l-4 border-green-500 cursor-pointer hover:shadow-xl transition-all"
          >
            <div className="text-2xl font-bold text-gray-900 mb-1">{stats.resolved}</div>
            <div className="text-gray-600 text-sm">Resolved</div>
            <div className="text-green-600 text-xs mt-2">Completed</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Critical Alerts & Quick Actions */}
          <div className="space-y-8">
            {/* Critical Alerts */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">🚨 Critical Alerts</h2>
                <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
                  {getCriticalReports().length} Active
                </span>
              </div>
              
              {getCriticalReports().length > 0 ? (
                <div className="space-y-4">
                  {getCriticalReports().map((report) => (
                    <div 
                      key={report.id}
                      onClick={() => router.push(`/admin/livefeed#${report.id}`)}
                      className="p-4 bg-red-50 border border-red-200 rounded-xl cursor-pointer hover:bg-red-100 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-red-800 capitalize">
                          {report.category}
                        </span>
                        <span className="text-red-600 text-sm">
                          {report.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-red-700 text-sm line-clamp-2">
                        {report.description}
                      </p>
                      {report.fileUrls && report.fileUrls.length > 0 && (
                        <div className="flex items-center gap-1 mt-2">
                          <span className="text-red-600">📷</span>
                          <span className="text-red-600 text-xs">{report.fileUrls.length} evidence</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">✅</div>
                  <p className="text-gray-600">No critical alerts at the moment</p>
                  <p className="text-gray-500 text-sm">All systems are stable</p>
                </div>
              )}
              
              <button
                onClick={() => router.push('/admin/livefeed')}
                className="w-full mt-4 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
              >
                View All Incidents
              </button>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">⚡ Quick Actions</h2>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => router.push('/admin/livefeed')}
                  className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 font-semibold hover:bg-blue-100 transition-colors text-left"
                >
                  <div className="text-2xl mb-2">📋</div>
                  <div>Live Feed</div>
                  <div className="text-blue-600 text-xs font-normal">Monitor incidents</div>
                </button>
                
                <button
                  onClick={() => router.push('/admin/analytics')}
                  className="p-4 bg-purple-50 border border-purple-200 rounded-xl text-purple-700 font-semibold hover:bg-purple-100 transition-colors text-left"
                >
                  <div className="text-2xl mb-2">📊</div>
                  <div>Analytics</div>
                  <div className="text-purple-600 text-xs font-normal">View reports</div>
                </button>
                
                <button
                  onClick={() => router.push('/admin/settings')}
                  className="p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 font-semibold hover:bg-green-100 transition-colors text-left"
                >
                  <div className="text-2xl mb-2">⚙️</div>
                  <div>Settings</div>
                  <div className="text-green-600 text-xs font-normal">Configure system</div>
                </button>
                
                {/* <button
                  onClick={() => window.open('/report', '_blank')}
                  className="p-4 bg-orange-50 border border-orange-200 rounded-xl text-orange-700 font-semibold hover:bg-orange-100 transition-colors text-left"
                >
                  <div className="text-2xl mb-2">📝</div>
                  <div>Test Report</div>
                  <div className="text-orange-600 text-xs font-normal">Submit test</div>
                </button> */}
              </div>
            </div>
          </div>

          {/* Right Column: Recent Activity & System Status */}
          <div className="space-y-8">
            {/* Recent Activity */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">🕒 Recent Activity</h2>
                <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-semibold">
                  Last 5 reports
                </span>
              </div>
              
              <div className="space-y-4">
                {getRecentReports().length > 0 ? (
                  getRecentReports().map((report) => (
                    <div 
                      key={report.id}
                      onClick={() => router.push(`/admin/livefeed#${report.id}`)}
                      className="flex items-center gap-4 p-3 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        report.category === 'assault' || report.category === 'fire' 
                          ? 'bg-red-100 text-red-600' 
                          : report.status === 'new'
                          ? 'bg-yellow-100 text-yellow-600'
                          : 'bg-blue-100 text-blue-600'
                      }`}>
                        {report.category === 'theft' ? '💰' : 
                         report.category === 'assault' ? '⚠️' : 
                         report.category === 'fire' ? '🔥' : 
                         report.category === 'accident' ? '🏥' : '📝'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-gray-900 capitalize text-sm">
                            {report.category}
                          </span>
                          <span className="text-gray-500 text-xs">
                            {report.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-gray-600 text-xs line-clamp-1">
                          {report.description}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-2">📭</div>
                    <p className="text-gray-600">No recent activity</p>
                  </div>
                )}
              </div>
            </div>

            {/* System Status */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">🔧 System Status</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="font-semibold text-green-800">Database</span>
                  </div>
                  <span className="text-green-700 text-sm">Connected</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="font-semibold text-green-800">Email Service</span>
                  </div>
                  <span className="text-green-700 text-sm">Operational</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="font-semibold text-green-800">File Storage</span>
                  </div>
                  <span className="text-green-700 text-sm">Online</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                    <span className="font-semibold text-blue-800">Live Updates</span>
                  </div>
                  <span className="text-blue-700 text-sm">Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}