import Link from "next/link";

export default function CTASection() {
  return (
    <section className="relative py-24 mt-20 overflow-hidden">
      {/* Background with gradient and patterns */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-blue-700 to-purple-800">
        {/* Animated grid pattern */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(#ffffff_1px,transparent_1px),linear-gradient(90deg,#ffffff_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        
        {/* Floating elements */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-float"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-accent/20 rounded-full blur-xl animate-float animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-white/5 rounded-full blur-lg animate-float animation-delay-4000"></div>
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
        {/* Badge */}
        <div className="inline-flex items-center px-6 py-3 bg-white/20 backdrop-blur-md rounded-full border border-white/30 mb-8">
          <span className="text-white/90 text-sm font-semibold">
            🚨 Immediate Response • 24/7 Support
          </span>
        </div>

        {/* Main Heading */}
        <h2 className="text-4xl md:text-6xl font-black text-white mb-6 leading-tight">
          Ready to Make Our{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-yellow-300">
            Campus Safer?
          </span>
        </h2>

        {/* Description */}
        <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto leading-relaxed">
          Join thousands of FUTO students using our real-time emergency reporting system. 
          Your report could save lives and prevent incidents.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12">
          <Link
            href="/student/report"
            className="group relative bg-white text-primary px-12 py-5 rounded-2xl font-bold text-lg shadow-2xl hover:shadow-3xl transition-all duration-500 hover:scale-110 hover:-translate-y-2"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-accent to-orange-500 rounded-2xl transform group-hover:scale-105 transition-transform duration-500 opacity-0 group-hover:opacity-100 -z-10"></div>
            <span className="relative flex items-center gap-3">
              🚨 
              <span className="bg-gradient-to-r from-primary to-blue-700 bg-clip-text text-transparent group-hover:text-white transition-colors duration-500">
                REPORT EMERGENCY NOW
              </span>
            </span>
          </Link>

          <Link
            href="/how-it-works"
            className="group border-2 border-white/50 text-white px-10 py-5 rounded-2xl font-bold text-lg backdrop-blur-sm hover:bg-white/10 hover:border-white transition-all duration-500 hover:scale-105 hover:-translate-y-1"
          >
            <span className="flex items-center gap-3">
              📖 Learn How It Works
            </span>
          </Link>
        </div>

        {/* Trust Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto">
          {[
            { icon: "⚡", stat: "< 30s", label: "Average Response Time" },
            { icon: "🔒", stat: "100%", label: "Anonymous Reporting" },
            { icon: "📱", stat: "15K+", label: "Active Users" },
          ].map((item, index) => (
            <div 
              key={index}
              className="text-center transform hover:scale-105 transition-transform duration-300"
            >
              <div className="text-3xl mb-3">{item.icon}</div>
              <div className="text-2xl font-black text-white mb-1">{item.stat}</div>
              <div className="text-white/70 text-sm">{item.label}</div>
            </div>
          ))}
        </div>

        {/* Security Badge */}
        <div className="mt-12 flex justify-center items-center gap-4 text-white/60 text-sm">
          <div className="flex items-center gap-2">
            <span>🔒</span>
            <span>End-to-End Encrypted</span>
          </div>
          <div className="w-1 h-1 bg-white/40 rounded-full"></div>
          <div className="flex items-center gap-2">
            <span>🛡️</span>
            <span>FUTO Certified</span>
          </div>
        </div>
      </div>

      {/* Bottom wave decoration */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg 
          viewBox="0 0 1200 120" 
          preserveAspectRatio="none" 
          className="w-full h-12 text-white fill-current"
        >
          <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" opacity=".25" className="shape-fill"></path>
          <path d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z" opacity=".5" className="shape-fill"></path>
          <path d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z" className="shape-fill"></path>
        </svg>
      </div>
    </section>
  );
}