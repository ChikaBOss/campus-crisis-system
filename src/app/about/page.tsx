import Navbar from "./../components/Navbar";
import Footer from "./../components/Footer";

export default function AboutPage() {
  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-orange-50 py-16">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-dark mb-6">
            About <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">CampusShield</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Revolutionizing campus safety through real-time emergency response and intelligent crisis management.
          </p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-6 py-16">
        {/* Mission Section */}
        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <div>
            <h2 className="text-3xl font-bold text-dark mb-6">Our Mission</h2>
            <p className="text-gray-700 mb-6 text-lg leading-relaxed">
              The Campus Crisis Management System is designed to transform safety and security within 
              the Federal University of Technology, Owerri by enabling instant, anonymous emergency 
              reporting and real-time response coordination.
            </p>
            <p className="text-gray-700 text-lg leading-relaxed">
              We bridge the critical communication gap between students and campus security, 
              providing a reliable digital lifeline during emergencies while maintaining the 
              highest standards of privacy and security.
            </p>
          </div>
          <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-lg">
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold text-dark mb-4">Key Objectives</h3>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start gap-3">
                <span className="text-accent mt-1">⚡</span>
                Reduce emergency response time to under 30 seconds
              </li>
              <li className="flex items-start gap-3">
                <span className="text-accent mt-1">🔒</span>
                Enable 100% anonymous reporting for sensitive cases
              </li>
              <li className="flex items-start gap-3">
                <span className="text-accent mt-1">📊</span>
                Provide real-time incident tracking and analytics
              </li>
              <li className="flex items-start gap-3">
                <span className="text-accent mt-1">🤝</span>
                Build trust between students and security personnel
              </li>
            </ul>
          </div>
        </div>

        {/* Problem & Solution */}
        <div className="grid md:grid-cols-2 gap-12">
          <div className="bg-red-50 rounded-2xl p-8 border border-red-200">
            <div className="text-3xl mb-4">⚠️</div>
            <h3 className="text-2xl font-bold text-dark mb-4">The Problem</h3>
            <p className="text-gray-700 mb-4">
              Traditional security systems in Nigerian universities face critical challenges:
            </p>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-1">•</span>
                Delayed emergency response due to manual reporting
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-1">•</span>
                Fear of retaliation prevents incident reporting
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-1">•</span>
                Lack of real-time communication channels
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-1">•</span>
                Inefficient coordination between security units
              </li>
            </ul>
          </div>

          <div className="bg-green-50 rounded-2xl p-8 border border-green-200">
            <div className="text-3xl mb-4">🚀</div>
            <h3 className="text-2xl font-bold text-dark mb-4">Our Solution</h3>
            <p className="text-gray-700 mb-4">
              CampusShield addresses these challenges through:
            </p>
            <ul className="space-y-2 text-gray-700">
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-1">•</span>
                Instant real-time emergency reporting
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-1">•</span>
                Anonymous reporting options
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-1">•</span>
                Live incident tracking and mapping
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-500 mt-1">•</span>
                Centralized security dashboard
              </li>
            </ul>
          </div>
        </div>
      </main>
      
      <Footer />
    </>
  );
}