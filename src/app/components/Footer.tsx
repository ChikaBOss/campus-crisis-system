import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-dark text-white border-t border-gray-700">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">🛡️</span>
              </div>
              <div>
                <h3 className="text-lg font-bold">CampusShield</h3>
                <p className="text-gray-400 text-sm">FUTO Security System</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm">
              Real-time emergency reporting and crisis management platform for FUTO campus.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-3 text-white text-sm">Quick Links</h4>
            <div className="flex flex-col gap-2 text-sm">
              {['Home', 'About', 'Features', 'How It Works'].map((item) => (
                <Link
                  key={item}
                  href={`/${item.toLowerCase().replace(' ', '-')}`}
                  className="text-gray-400 hover:text-accent transition-colors"
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>

          {/* Emergency */}
          <div>
            <h4 className="font-semibold mb-3 text-white text-sm">Emergency</h4>
            <div className="flex flex-col gap-2 text-sm">
              <Link
                href="/student/report"
                className="text-accent hover:text-orange-400 font-semibold"
              >
                🚨 Report Emergency
              </Link>
              <Link
                href="/admin/login"
                className="text-gray-400 hover:text-primary"
              >
                Admin Login
              </Link>
              <Link
                href="/emergency-contacts"
                className="text-gray-400 hover:text-primary"
              >
                Contacts
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 pt-4 flex flex-col md:flex-row justify-between items-center gap-3">
          <div className="text-center md:text-left order-2 md:order-1">
            <p className="text-gray-400 text-xs">
              © {currentYear} Campus Crisis Management System
            </p>
          </div>
          
          <div className="text-center order-1 md:order-2">
            <p className="text-gray-400 text-xs">
              Developed by{" "}
              <span className="text-accent font-semibold">
                Chika Favour Chisom
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 text-gray-500 text-xs order-3">
            <span>FUTO</span>
            <span>•</span>
            <span>IT Department</span>
          </div>
        </div>
      </div>
    </footer>
  );
}