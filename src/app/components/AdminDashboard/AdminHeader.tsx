"use client";

type HeaderProps = {
  onLogout: () => void;
  title?: string;
  description?: string;
};

export default function AdminHeader({ 
  onLogout, 
  title = "Dashboard Overview",
  description = "Monitor and manage campus emergency reports in real-time"
}: HeaderProps) {
  return (
    <header className="bg-dark text-white shadow-lg border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Title Section */}
          <div className="flex-1">
            <h1 className="text-2xl font-black text-white">
              {title}
            </h1>
            <p className="text-gray-400 mt-1">{description}</p>
          </div>

          {/* User Info & Logout */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                <span className="text-gray-400 text-sm">👤</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-white">Security Team</p>
                <p className="text-xs text-gray-400">Admin</p>
              </div>
            </div>
            
            <div className="w-px h-6 bg-gray-600 hidden sm:block"></div>
            
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-300 hover:bg-red-900 hover:text-white transition-all duration-300 group border border-gray-600 hover:border-red-700"
            >
              <span className="group-hover:scale-110 transition-transform">🚪</span>
              <span className="font-semibold">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}