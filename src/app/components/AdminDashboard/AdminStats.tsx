"use client";

export default function AdminStats() {
  const stats = [
    {
      title: "Total Reports",
      value: "58",
      icon: "📊",
      color: "from-blue-500 to-cyan-500",
      border: "border-l-blue-500"
    },
    {
      title: "New Reports", 
      value: "12",
      icon: "🆕",
      color: "from-yellow-500 to-amber-500",
      border: "border-l-yellow-500"
    },
    {
      title: "In Progress",
      value: "23", 
      icon: "🔄",
      color: "from-orange-500 to-red-500",
      border: "border-l-orange-500"
    },
    {
      title: "Resolved",
      value: "43",
      icon: "✅", 
      color: "from-green-500 to-emerald-500",
      border: "border-l-green-500"
    },
    {
      title: "Critical",
      value: "8",
      icon: "🚨",
      color: "from-red-500 to-pink-500", 
      border: "border-l-red-500"
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-6">
      {stats.map((stat, index) => (
        <div 
          key={index}
          className={`bg-dark border border-gray-700 rounded-xl p-4 shadow-lg ${stat.border} border-l-4`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${stat.color} flex items-center justify-center`}>
              <span className="text-lg">{stat.icon}</span>
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-gray-400">{stat.title}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}