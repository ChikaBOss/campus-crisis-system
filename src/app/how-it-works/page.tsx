import Navbar from "./../components/Navbar";
import Footer from "./../components/Footer";

export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: "📝",
      title: "Submit Report",
      description: "Students quickly fill out an emergency form with incident details, photos, videos, and automatic location tagging.",
      color: "from-blue-500 to-cyan-500"
    },
    {
      number: "02",
      icon: "🚨",
      title: "Instant Alert",
      description: "The system immediately notifies campus security units with real-time push notifications and incident details.",
      color: "from-orange-500 to-red-500"
    },
    {
      number: "03",
      icon: "👮",
      title: "Security Response",
      description: "Security personnel review, verify, and dispatch response teams with live location tracking and resource coordination.",
      color: "from-green-500 to-emerald-500"
    },
    {
      number: "04",
      icon: "✅",
      title: "Resolution & Feedback",
      description: "Incident status is updated to 'Resolved' with follow-up actions and feedback collection for continuous improvement.",
      color: "from-purple-500 to-indigo-500"
    }
  ];

  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-orange-50 py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-dark mb-6">
            How <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">It Works</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A simple, efficient process designed for rapid emergency response and seamless coordination between students and security.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-6 py-16">
        {/* Steps Timeline */}
        <div className="relative">
          {/* Connecting Line */}
          <div className="hidden lg:block absolute top-24 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-200 via-orange-200 to-green-200 transform -translate-y-1/2 z-0"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 relative z-10">
            {steps.map((step, index) => (
              <div 
                key={index}
                className="group text-center"
              >
                {/* Step Number & Icon */}
                <div className="relative mb-6">
                  <div className={`w-20 h-20 mx-auto bg-gradient-to-r ${step.color} rounded-2xl flex flex-col items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <span className="text-2xl mb-1">{step.icon}</span>
                    <span className="text-xs font-bold opacity-90">STEP {step.number}</span>
                  </div>
                  
                  {/* Connector Dots */}
                  {index < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-10 -right-4 w-8 h-8 bg-white rounded-full border-4 border-orange-200 z-20"></div>
                  )}
                </div>

                {/* Content */}
                <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-lg group-hover:shadow-xl transition-all duration-500 group-hover:-translate-y-2">
                  <h3 className="text-xl font-bold text-dark mb-4 group-hover:text-primary transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-16 grid md:grid-cols-2 gap-8">
          <div className="bg-blue-50 rounded-2xl p-8 border border-blue-200">
            <div className="text-3xl mb-4">🔒</div>
            <h3 className="text-xl font-bold text-dark mb-4">Anonymous Option</h3>
            <p className="text-gray-700">
              Students can choose to report incidents anonymously to protect their identity 
              while still ensuring campus security receives critical safety information.
            </p>
          </div>
          
          <div className="bg-green-50 rounded-2xl p-8 border border-green-200">
            <div className="text-3xl mb-4">⚡</div>
            <h3 className="text-xl font-bold text-dark mb-4">Fast Response</h3>
            <p className="text-gray-700">
              Our system is optimized for rapid response, ensuring that emergency reports 
              are processed and forwarded to security personnel as quickly as possible.
            </p>
          </div>
        </div>
      </main>
      
      <Footer />
    </>
  );
}