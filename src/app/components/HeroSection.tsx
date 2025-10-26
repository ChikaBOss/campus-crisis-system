import Link from "next/link";

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-orange-50 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating shapes */}
        <div className="absolute top-1/4 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float"></div>
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-orange-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-80 h-80 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-float animation-delay-4000"></div>
        
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(#000_1px,transparent_1px),linear-gradient(90deg,#000_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
        {/* Animated badge */}
        <div className="inline-flex items-center gap-2 px-6 py-3 bg-white/80 backdrop-blur-md rounded-full border border-white/20 shadow-lg mb-8 animate-fade-in-up">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-semibold text-gray-700">LIVE • FUTO Campus Security</span>
          </div>
        </div>

        {/* Main heading with gradient and animation */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 animate-fade-in-up animation-delay-200">
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-blue-700 to-orange-600 leading-tight">
            Campus
          </span>
          <span className="block text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-blue-600 leading-tight mt-2">
            Crisis Shield
          </span>
        </h1>

        {/* Animated subtitle */}
        <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed animate-fade-in-up animation-delay-400">
          <span className="bg-gradient-to-r from-orange-600 to-blue-600 bg-clip-text text-transparent font-semibold">
            Real-time emergency response
          </span>{" "}
          with anonymous reporting, instant alerts, and AI-powered threat detection
        </p>

        {/* Enhanced CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16 animate-fade-in-up animation-delay-600">
          <Link
            href="/student/report"
            className="group relative bg-gradient-to-r from-orange-500 to-orange-600 text-white px-10 py-5 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-orange-500/25 transition-all duration-300 hover:scale-105 hover:-translate-y-1"
          >
            <div className="absolute inset-0 bg-white/20 rounded-2xl transform group-hover:scale-110 transition-transform duration-300"></div>
            <span className="relative flex items-center gap-3">
              🚨 
              <span className="bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
                REPORT EMERGENCY
              </span>
            </span>
          </Link>

          <Link
            href="/dashboard"
            className="group bg-white/80 backdrop-blur-md text-gray-800 px-10 py-5 rounded-2xl font-bold text-lg border border-white/20 shadow-2xl hover:shadow-xl transition-all duration-300 hover:scale-105 hover:-translate-y-1"
          >
            <span className="flex items-center gap-3">
              📊 
              <span className="bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                VIEW DASHBOARD
              </span>
            </span>
          </Link>
        </div>

        {/* Enhanced stats with hover effects */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto animate-fade-in-up animation-delay-800">
          {[
            { number: "24/7", label: "Active Monitoring", icon: "🛡️" },
            { number: "100%", label: "Anonymous Reporting", icon: "🎭" },
            { number: "<30s", label: "Average Response Time", icon: "⚡" }
          ].map((stat, index) => (
            <div 
              key={index}
              className="group bg-white/60 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2"
            >
              <div className="text-4xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
                {stat.icon}
              </div>
              <div className="text-3xl font-black bg-gradient-to-r from-blue-600 to-orange-600 bg-clip-text text-transparent mb-2">
                {stat.number}
              </div>
              <div className="text-gray-600 font-semibold">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Trust indicators */}
        <div className="mt-16 animate-fade-in-up animation-delay-1000">
          <p className="text-gray-500 text-sm mb-6">Trusted by 15,000+ FUTO Students</p>
          <div className="flex justify-center items-center gap-8 opacity-60">
            <div className="text-2xl">🏆</div>
            <div className="text-2xl">🛡️</div>
            <div className="text-2xl">🔒</div>
            <div className="text-2xl">📱</div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-gray-400 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-gray-400 rounded-full mt-2"></div>
        </div>
      </div>
    </section>
  );
}