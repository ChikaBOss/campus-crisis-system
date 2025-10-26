import Navbar from "./../components/Navbar";
import Footer from "./../components/Footer";

export default function FeaturesPage() {
  const features = [
    {
      icon: "🎭",
      title: "Anonymous Reporting",
      desc: "Students can report emergencies without revealing their identity, ensuring privacy and encouraging more reports of sensitive incidents.",
      color: "from-purple-500 to-blue-500"
    },
    {
      icon: "⚡",
      title: "Real-Time Updates",
      desc: "Instant reporting and live incident tracking with push notifications to security personnel for immediate response coordination.",
      color: "from-green-500 to-blue-500"
    },
    {
      icon: "📊",
      title: "Admin Dashboard",
      desc: "Comprehensive management interface for security personnel to verify, categorize, and resolve reports with real-time analytics.",
      color: "from-orange-500 to-red-500"
    },
    {
      icon: "🔒",
      title: "Secure Cloud Storage",
      desc: "End-to-end encrypted data storage using Firebase, ensuring all reports and user data remain protected and confidential.",
      color: "from-blue-500 to-purple-600"
    },
    {
      icon: "📍",
      title: "Live Location Tracking",
      desc: "Automatic GPS location tagging with incident reports, enabling security teams to pinpoint emergency locations accurately.",
      color: "from-teal-500 to-green-500"
    },
    {
      icon: "📈",
      title: "Analytics & Insights",
      desc: "Advanced data analytics and visualization tools that provide security teams with actionable insights, trend analysis, and predictive modeling to proactively address security concerns and optimize resource allocation across campus.",
      color: "from-indigo-500 to-purple-500"
    }
  ];

  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-orange-50 py-20">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-dark mb-6">
            Features <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Features</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover how CampusShield combines cutting-edge technology with user-friendly design 
            to revolutionize campus safety and emergency response.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-16">
        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="group bg-white rounded-2xl p-8 border border-gray-200 shadow-lg hover:shadow-2xl transition-all duration-500 hover:scale-105 hover:-translate-y-2"
            >
              {/* Icon with gradient background */}
              <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <span className="text-2xl">{feature.icon}</span>
              </div>
              
              {/* Content */}
              <h3 className="text-xl font-bold text-dark mb-4 group-hover:text-primary transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {feature.desc}
              </p>
              
              {/* Hover effect line */}
              <div className="w-0 h-1 bg-gradient-to-r from-primary to-accent mt-4 group-hover:w-full transition-all duration-500"></div>
            </div>
          ))}
        </div>
      </main>
      
      <Footer />
    </>
  );
}