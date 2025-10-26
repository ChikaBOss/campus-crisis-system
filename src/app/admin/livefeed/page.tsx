"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

interface Report {
  id: string;
  category: string;
  description: string;
  status: string;
  isAnonymous?: boolean;
  studentId?: string;
  phoneNumber?: string;
  email?: string;
  regNumber?: string;
  fileUrls?: string[];
  createdAt?: { seconds: number; nanoseconds: number };
  updatedAt?: { seconds: number; nanoseconds: number };
}

interface Analytics {
  totalReports: number;
  resolvedCount: number;
  inProgressCount: number;
  withMediaCount: number;
  todayCount: number;
}

export default function AdminLiveFeed() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [filter, setFilter] = useState("all");
  const [selectedMedia, setSelectedMedia] = useState<{url: string; type: 'image' | 'video'} | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [analytics, setAnalytics] = useState<Analytics>({
    totalReports: 0,
    resolvedCount: 0,
    inProgressCount: 0,
    withMediaCount: 0,
    todayCount: 0
  });
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");

  useEffect(() => {
    const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Report[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Report[];

      setReports(list);
      calculateAnalytics(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Calculate comprehensive analytics
  const calculateAnalytics = (reportsList: Report[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const resolved = reportsList.filter(r => r.status === 'resolved').length;
    const inProgress = reportsList.filter(r => r.status === 'in-progress').length;
    const withMedia = reportsList.filter(r => r.fileUrls && r.fileUrls.length > 0).length;
    const todayCount = reportsList.filter(r => {
      if (!r.createdAt) return false;
      const reportDate = new Date(r.createdAt.seconds * 1000);
      return reportDate >= today;
    }).length;

    setAnalytics({
      totalReports: reportsList.length,
      resolvedCount: resolved,
      inProgressCount: inProgress,
      withMediaCount: withMedia,
      todayCount
    });
  };

  // Safe category display function
  const getCategoryDisplay = (category: string) => {
    if (!category) return { name: "Unknown", icon: "📝", color: "bg-gray-100 text-gray-700" };
    
    const categoryMap: {[key: string]: { name: string; icon: string; color: string }} = {
      'theft': { name: 'Theft', icon: '💰', color: 'bg-purple-100 text-purple-700' },
      'assault': { name: 'Assault', icon: '⚠️', color: 'bg-red-100 text-red-700' },
      'harassment': { name: 'Harassment', icon: '🚫', color: 'bg-pink-100 text-pink-700' },
      'accident': { name: 'Accident', icon: '🏥', color: 'bg-blue-100 text-blue-700' },
      'fire': { name: 'Fire', icon: '🔥', color: 'bg-orange-100 text-orange-700' },
      'suspicious': { name: 'Suspicious', icon: '👀', color: 'bg-yellow-100 text-yellow-700' },
      'facility': { name: 'Facility', icon: '🏛️', color: 'bg-indigo-100 text-indigo-700' },
      'other': { name: 'Other', icon: '📝', color: 'bg-gray-100 text-gray-700' }
    };

    return categoryMap[category] || { 
      name: category?.replace(/-/g, ' ') || 'Unknown', 
      icon: '📝',
      color: 'bg-gray-100 text-gray-700'
    };
  };

  const getStatusDisplay = (status: string) => {
    const statusMap = {
      'in-progress': { text: 'In Progress', color: 'bg-blue-100 text-blue-800', dot: 'bg-blue-500' },
      'resolved': { text: 'Resolved', color: 'bg-green-100 text-green-800', dot: 'bg-green-500' }
    };
    return statusMap[status as keyof typeof statusMap] || { text: 'In Progress', color: 'bg-blue-100 text-blue-800', dot: 'bg-blue-500' };
  };

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const reportRef = doc(db, "reports", id);
      await updateDoc(reportRef, { 
        status: newStatus,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error("Error updating report:", error);
      alert("❌ Failed to update report.");
    }
  };

  const deleteReport = async (id: string) => {
    try {
      const reportRef = doc(db, "reports", id);
      await deleteDoc(reportRef);
      setShowDeleteConfirm(null);
      setSelectedReport(null);
      alert("✅ Report deleted successfully!");
    } catch (error) {
      console.error("Error deleting report:", error);
      alert("❌ Failed to delete report.");
    }
  };

  const getMediaType = (url: string): 'image' | 'video' => {
    const videoExtensions = ['.mp4', '.mov', '.avi', '.webm', '.ogg'];
    const extension = url.toLowerCase().split('.').pop();
    return videoExtensions.includes(`.${extension}`) ? 'video' : 'image';
  };

  // Enhanced filtering with search
  const filteredReports = reports.filter(report => {
    // Status/type filter
    if (filter === "all") return true;
    if (filter === "with-media") return report.fileUrls && report.fileUrls.length > 0;
    if (filter === "today") {
      if (!report.createdAt) return false;
      const today = new Date();
      const reportDate = new Date(report.createdAt.seconds * 1000);
      return reportDate.toDateString() === today.toDateString();
    }
    return report.status === filter;
  }).filter(report => {
    // Search filter
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      report.description?.toLowerCase().includes(term) ||
      report.studentId?.toLowerCase().includes(term) ||
      report.category?.toLowerCase().includes(term) ||
      report.phoneNumber?.includes(term)
    );
  }).sort((a, b) => {
    // Sorting
    switch (sortBy) {
      case "oldest":
        return (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0);
      case "newest":
      default:
        return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
    }
  });

  // Quick actions
  const markAllAsResolved = async () => {
    if (!confirm("Mark all visible reports as resolved?")) return;
    
    try {
      const promises = filteredReports
        .filter(report => report.status !== 'resolved')
        .map(report => updateStatus(report.id, 'resolved'));
      
      await Promise.all(promises);
      alert("✅ All reports marked as resolved!");
    } catch (error) {
      console.error("Error updating reports:", error);
      alert("❌ Failed to update some reports.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading live feed...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 py-8">
      <div className="max-w-7xl mx-auto px-6">
        {/* Enhanced Header with Advanced Analytics */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 border border-blue-100">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-6">
            <div>
              <h1 className="text-4xl font-black text-gray-900 mb-2">
                Live <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-cyan-600">Incident Feed</span>
              </h1>
              <p className="text-gray-600 text-lg">
                Real-time monitoring of campus security incidents
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={markAllAsResolved}
                className="px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary-dark transition-colors flex items-center gap-2"
              >
                ✅ Mark All Resolved
              </button>
            </div>
          </div>

          {/* Enhanced Analytics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            <div className="bg-blue-50 rounded-2xl p-4 text-center border border-blue-200">
              <div className="text-2xl font-black text-blue-600">{analytics.totalReports}</div>
              <div className="text-sm text-blue-700 font-medium">Total</div>
            </div>
            <div className="bg-green-50 rounded-2xl p-4 text-center border border-green-200">
              <div className="text-2xl font-black text-green-600">{analytics.resolvedCount}</div>
              <div className="text-sm text-green-700 font-medium">Resolved</div>
            </div>
            <div className="bg-blue-50 rounded-2xl p-4 text-center border border-blue-200">
              <div className="text-2xl font-black text-blue-600">{analytics.inProgressCount}</div>
              <div className="text-sm text-blue-700 font-medium">In Progress</div>
            </div>
            <div className="bg-purple-50 rounded-2xl p-4 text-center border border-purple-200">
              <div className="text-2xl font-black text-purple-600">{analytics.withMediaCount}</div>
              <div className="text-sm text-purple-700 font-medium">With Media</div>
            </div>
            <div className="bg-orange-50 rounded-2xl p-4 text-center border border-orange-200">
              <div className="text-2xl font-black text-orange-600">{analytics.todayCount}</div>
              <div className="text-sm text-orange-700 font-medium">Today</div>
            </div>
          </div>

          {/* Live Status Bar */}
          <div className="flex items-center justify-between gap-4 p-4 bg-gradient-to-r from-green-50 to-cyan-50 rounded-2xl border border-green-200">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <span className="font-semibold text-green-800">LIVE</span>
              </div>
              <span className="text-green-700">Real-time monitoring active</span>
            </div>
            <div className="text-sm text-green-600 font-medium">
              Last updated: {new Date().toLocaleTimeString()}
            </div>
          </div>
        </div>

        {/* Enhanced Controls Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-200">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="flex-1 w-full lg:max-w-md">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search reports by description, student ID, phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                  🔍
                </div>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Sort and Filter Controls */}
            <div className="flex flex-wrap gap-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary"
              >
                <option value="all">All Reports</option>
                <option value="today">Today Only</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="with-media">With Media</option>
              </select>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-200 text-sm text-gray-600">
            <span>Showing {filteredReports.length} of {reports.length} reports</span>
            {searchTerm && (
              <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                Search: "{searchTerm}"
              </span>
            )}
          </div>
        </div>

        {/* Enhanced Timeline Layout */}
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-6 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-cyan-500 rounded-full hidden lg:block"></div>

          {/* Reports List */}
          {filteredReports.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-lg p-12 text-center border border-gray-100">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No Reports Found</h3>
              <p className="text-gray-600">
                {searchTerm ? `No reports matching "${searchTerm}"` : `No ${filter !== 'all' ? filter : ''} reports at the moment`}
              </p>
              {(searchTerm || filter !== 'all') && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setFilter("all");
                  }}
                  className="mt-4 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredReports.map((report, index) => {
                const categoryInfo = getCategoryDisplay(report.category);
                const statusInfo = getStatusDisplay(report.status || 'in-progress');
                const createdAt = report.createdAt 
                  ? new Date(report.createdAt.seconds * 1000)
                  : new Date();
                const timeAgo = createdAt.toLocaleTimeString([], { 
                  hour: '2-digit', minute: '2-digit' 
                });
                const isToday = new Date().toDateString() === createdAt.toDateString();

                return (
                  <div
                    key={report.id}
                    className="relative bg-white rounded-3xl shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-[1.02] border border-gray-100 group cursor-pointer"
                    onClick={() => setSelectedReport(report)}
                  >
                    {/* Timeline Dot */}
                    <div className="absolute -left-4 top-8 w-8 h-8 bg-white rounded-full border-4 border-primary shadow-lg hidden lg:flex items-center justify-center">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                    </div>

                    <div className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                        {/* Category Icon */}
                        <div className={`w-16 h-16 rounded-2xl ${categoryInfo.color} flex items-center justify-center flex-shrink-0 relative`}>
                          <span className="text-2xl">{categoryInfo.icon}</span>
                          {isToday && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                          )}
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-xl font-bold text-gray-900">
                                  {categoryInfo.name} Incident
                                </h3>
                                {!report.isAnonymous && report.studentId && (
                                  <span className="text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                                    Student {report.studentId}
                                  </span>
                                )}
                              </div>
                              
                              <p className="text-gray-700 leading-relaxed mb-3 line-clamp-2">
                                {report.description}
                              </p>

                              {/* Enhanced Media Preview */}
                              {report.fileUrls && report.fileUrls.length > 0 && (
                                <div className="mt-4">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="text-sm font-semibold text-gray-700">Evidence:</span>
                                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                                      {report.fileUrls.length} file{report.fileUrls.length > 1 ? 's' : ''}
                                    </span>
                                  </div>
                                  <div className="flex gap-2 overflow-x-auto pb-2">
                                    {report.fileUrls.slice(0, 4).map((url, mediaIndex) => {
                                      const type = getMediaType(url);
                                      return (
                                        <div
                                          key={mediaIndex}
                                          className="relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border border-gray-200 hover:border-primary transition-colors group/media"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedMedia({ url, type });
                                          }}
                                        >
                                          {type === 'image' ? (
                                            <img
                                              src={url}
                                              alt={`Evidence ${mediaIndex + 1}`}
                                              className="w-full h-full object-cover group-hover/media:scale-110 transition-transform"
                                            />
                                          ) : (
                                            <div className="w-full h-full bg-gray-800 flex items-center justify-center cursor-pointer relative">
                                              <video className="absolute inset-0 w-full h-full object-cover opacity-60">
                                                <source src={url} type="video/mp4" />
                                              </video>
                                              <div className="relative z-10 text-white text-2xl">🎥</div>
                                            </div>
                                          )}
                                          {mediaIndex === 3 && report.fileUrls && report.fileUrls.length > 4 && (
                                            <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
                                              <span className="text-white text-sm font-bold">
                                                +{report.fileUrls.length - 4}
                                              </span>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-3 flex-shrink-0">
                              <div className={`px-4 py-2 rounded-full text-sm font-semibold ${statusInfo.color} flex items-center gap-2`}>
                                <div className={`w-2 h-2 rounded-full ${statusInfo.dot}`}></div>
                                {statusInfo.text}
                              </div>
                            </div>
                          </div>

                          {/* Enhanced Footer */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-gray-100">
                            <div className="flex items-center gap-4 text-sm text-gray-500 flex-wrap">
                              <span className="flex items-center gap-2">
                                <span>🕒</span>
                                {isToday ? `Today ${timeAgo}` : createdAt.toLocaleDateString()}
                              </span>
                              {report.isAnonymous ? (
                                <span className="flex items-center gap-2">
                                  <span>🎭</span>
                                  Anonymous
                                </span>
                              ) : (
                                <>
                                  {report.phoneNumber && (
                                    <span className="flex items-center gap-2">
                                      <span>📞</span>
                                      {report.phoneNumber}
                                    </span>
                                  )}
                                  {report.email && (
                                    <span className="flex items-center gap-2">
                                      <span>📧</span>
                                      {report.email}
                                    </span>
                                  )}
                                </>
                              )}
                              {report.fileUrls && report.fileUrls.length > 0 && (
                                <span className="flex items-center gap-2">
                                  <span>📷</span>
                                  {report.fileUrls.length} media
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3">
                              <select
                                value={report.status || "in-progress"}
                                onChange={(e) => updateStatus(report.id, e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                className={`px-3 py-2 rounded-lg text-sm font-semibold border-0 focus:ring-2 focus:ring-opacity-20 ${
                                  (report.status || 'in-progress') === 'in-progress'
                                    ? 'bg-blue-100 text-blue-800 focus:ring-blue-500'
                                    : 'bg-green-100 text-green-800 focus:ring-green-500'
                                }`}
                              >
                                <option value="in-progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                              </select>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowDeleteConfirm(report.id);
                                }}
                                className="px-3 py-2 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors flex items-center gap-2"
                              >
                                🗑️
                              </button>

                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedReport(report);
                                }}
                                className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors"
                              >
                                View Details
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Enhanced Report Details Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 sticky top-0 bg-white rounded-t-3xl">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">Incident Details</h3>
                  <p className="text-gray-600">
                    Reported {selectedReport.createdAt ? 
                      new Date(selectedReport.createdAt.seconds * 1000).toLocaleString() : 
                      'Unknown time'}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl w-8 h-8 flex items-center justify-center"
                >
                  ×
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  {/* Description */}
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">Description</h4>
                    <p className="text-gray-700 bg-gray-50 p-4 rounded-xl">{selectedReport.description}</p>
                  </div>

                  {/* Enhanced Media Gallery */}
                  {selectedReport.fileUrls && selectedReport.fileUrls.length > 0 && (
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-3">Evidence Media</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {selectedReport.fileUrls.map((url, index) => {
                          const type = getMediaType(url);
                          return (
                            <div
                              key={index}
                              className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 hover:border-primary transition-colors cursor-pointer group"
                              onClick={() => setSelectedMedia({ url, type })}
                            >
                              {type === 'image' ? (
                                <img
                                  src={url}
                                  alt={`Evidence ${index + 1}`}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                />
                              ) : (
                                <div className="w-full h-full bg-gray-800 flex flex-col items-center justify-center relative">
                                  <video className="absolute inset-0 w-full h-full object-cover opacity-60">
                                    <source src={url} type="video/mp4" />
                                  </video>
                                  <div className="relative z-10 text-white text-3xl mb-2">🎥</div>
                                  <div className="relative z-10 text-white text-xs">Video {index + 1}</div>
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all flex items-center justify-center">
                                <div className="text-white text-2xl opacity-0 group-hover:opacity-100 transition-opacity">
                                  🔍
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Enhanced Sidebar */}
                <div className="space-y-6">
                  {/* Status Card */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Incident Status</h4>
                    <div className="space-y-3">
                      <select
                        value={selectedReport.status || "in-progress"}
                        onChange={(e) => {
                          updateStatus(selectedReport.id, e.target.value);
                          setSelectedReport({...selectedReport, status: e.target.value});
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-primary"
                      >
                        <option value="in-progress">🔵 In Progress</option>
                        <option value="resolved">🟢 Resolved</option>
                      </select>
                      {selectedReport.updatedAt && (
                        <p className="text-xs text-gray-500">
                          Last updated: {new Date(selectedReport.updatedAt.seconds * 1000).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Reporter Info Card */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Reporter Information</h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Type:</span>
                        <span className={`font-medium ${selectedReport.isAnonymous ? 'text-orange-600' : 'text-green-600'}`}>
                          {selectedReport.isAnonymous ? 'Anonymous' : 'Identified'}
                        </span>
                      </div>
                      {!selectedReport.isAnonymous && (
                        <>
                          {selectedReport.studentId && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Student ID:</span>
                              <span className="font-medium">{selectedReport.studentId}</span>
                            </div>
                          )}
                          {selectedReport.regNumber && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Reg Number:</span>
                              <span className="font-medium">{selectedReport.regNumber}</span>
                            </div>
                          )}
                          {selectedReport.phoneNumber && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Phone:</span>
                              <span className="font-medium">{selectedReport.phoneNumber}</span>
                            </div>
                          )}
                          {selectedReport.email && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Email:</span>
                              <span className="font-medium">{selectedReport.email}</span>
                            </div>
                          )}
                        </>
                      )}
                      <div className="flex justify-between">
                        <span className="text-gray-600">Category:</span>
                        <span className="font-medium">{getCategoryDisplay(selectedReport.category).name}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions Card */}
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Quick Actions</h4>
                    <div className="space-y-3">
                      <button
                        onClick={() => {
                          updateStatus(selectedReport.id, "resolved");
                          setSelectedReport({...selectedReport, status: "resolved"});
                        }}
                        className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                      >
                        ✅ Mark Resolved
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(selectedReport.id)}
                        className="w-full bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                      >
                        🗑️ Delete Report
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setSelectedReport(null)}
                  className="flex-1 border-2 border-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Media Viewer Modal */}
      {selectedMedia && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-4 z-[60]">
          <div className="relative max-w-4xl max-h-[90vh] w-full">
            <button
              onClick={() => setSelectedMedia(null)}
              className="absolute -top-12 right-0 text-white text-2xl hover:text-gray-300 transition-colors bg-black bg-opacity-50 rounded-full w-10 h-10 flex items-center justify-center"
            >
              ×
            </button>
            
            <div className="bg-black rounded-xl overflow-hidden">
              {selectedMedia.type === 'image' ? (
                <img
                  src={selectedMedia.url}
                  alt="Evidence media"
                  className="w-full h-auto max-h-[80vh] object-contain"
                />
              ) : (
                <video
                  controls
                  autoPlay
                  className="w-full h-auto max-h-[80vh]"
                >
                  <source src={selectedMedia.url} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              )}
            </div>
            
            <div className="flex justify-center mt-4 gap-4">
              <a
                href={selectedMedia.url}
                download
                className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2"
              >
                📥 Download
              </a>
              <button
                onClick={() => setSelectedMedia(null)}
                className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-[70]">
          <div className="bg-white rounded-3xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="text-6xl mb-4">⚠️</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Delete Report?</h3>
              <p className="text-gray-600 mb-6">
                This action cannot be undone. The report and all associated media will be permanently deleted.
              </p>
              
              <div className="flex gap-4">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 border-2 border-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => deleteReport(showDeleteConfirm)}
                  className="flex-1 bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}