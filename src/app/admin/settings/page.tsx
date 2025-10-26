"use client";

import { useState, useEffect } from "react";
import { updatePassword, updateProfile } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  // Profile State
  const [profileData, setProfileData] = useState({
    displayName: "Security Admin",
    email: auth.currentUser?.email || "admin@futo.edu.ng"
  });

  // Password State
  const [passwordData, setPasswordData] = useState({
    newPassword: "",
    confirmPassword: ""
  });

  // Email Notification State
  const [notificationEmails, setNotificationEmails] = useState<string[]>([]);
  const [newEmail, setNewEmail] = useState("");

  // Password visibility states
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Load notification emails on component mount
  useEffect(() => {
    loadNotificationEmails();
  }, []);

  const loadNotificationEmails = async () => {
    try {
      const docRef = doc(db, "settings", "notifications");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setNotificationEmails(docSnap.data().adminEmails || ['futocampusprotection@gmail.com']);
      } else {
        // Initialize with default email
        await setDoc(docRef, {
          adminEmails: ['futocampusprotection@gmail.com'],
          updatedAt: new Date()
        });
        setNotificationEmails(['futocampusprotection@gmail.com']);
      }
    } catch (error) {
      console.error("Error loading notification emails:", error);
      setNotificationEmails(['futocampusprotection@gmail.com']);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });

    try {
      setLoading(true);
      const user = auth.currentUser;
      
      if (user) {
        // Update display name in Firebase Auth
        await updateProfile(user, {
          displayName: profileData.displayName
        });
        
        setMessage({ 
          text: "✅ Profile updated successfully!", 
          type: "success" 
        });
      } else {
        setMessage({ 
          text: "⚠️ No user is currently logged in.", 
          type: "error" 
        });
      }
    } catch (error: any) {
      console.error("Profile update error:", error);
      setMessage({ 
        text: `❌ Error: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });

    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      setMessage({ text: "Please fill in all fields.", type: "error" });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ text: "Passwords do not match.", type: "error" });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ text: "Password must be at least 6 characters.", type: "error" });
      return;
    }

    try {
      setLoading(true);
      const user = auth.currentUser;
      
      if (user) {
        // Set initial password for admin
        await updatePassword(user, passwordData.newPassword);
        
        setMessage({ 
          text: "✅ Admin password set successfully!", 
          type: "success" 
        });
        
        // Reset form
        setPasswordData({
          newPassword: "",
          confirmPassword: ""
        });
        
        // Reset visibility states
        setShowNewPassword(false);
        setShowConfirmPassword(false);
      } else {
        setMessage({ 
          text: "⚠️ No admin user is logged in.", 
          type: "error" 
        });
      }
    } catch (error: any) {
      console.error("Password setup error:", error);
      setMessage({ 
        text: `❌ Error: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmail = async () => {
    if (!newEmail) {
      setMessage({ text: "Please enter an email address", type: "error" });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      setMessage({ text: "Please enter a valid email address", type: "error" });
      return;
    }

    if (notificationEmails.includes(newEmail)) {
      setMessage({ text: "This email is already in the list", type: "error" });
      return;
    }

    try {
      setLoading(true);
      const updatedEmails = [...notificationEmails, newEmail];
      
      await setDoc(doc(db, "settings", "notifications"), {
        adminEmails: updatedEmails,
        updatedAt: new Date()
      });
      
      setNotificationEmails(updatedEmails);
      setNewEmail("");
      setMessage({ 
        text: "✅ Email added successfully!", 
        type: "success" 
      });
    } catch (error: any) {
      console.error("Error adding email:", error);
      setMessage({ 
        text: `❌ Error: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveEmail = async (emailToRemove: string) => {
    if (notificationEmails.length <= 1) {
      setMessage({ 
        text: "Cannot remove the last email address", 
        type: "error" 
      });
      return;
    }

    try {
      setLoading(true);
      const updatedEmails = notificationEmails.filter(email => email !== emailToRemove);
      
      await setDoc(doc(db, "settings", "notifications"), {
        adminEmails: updatedEmails,
        updatedAt: new Date()
      });
      
      setNotificationEmails(updatedEmails);
      setMessage({ 
        text: "✅ Email removed successfully!", 
        type: "success" 
      });
    } catch (error: any) {
      console.error("Error removing email:", error);
      setMessage({ 
        text: `❌ Error: ${error.message}`, 
        type: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  const getMessageColor = (type: string) => {
    switch (type) {
      case "success": return "text-green-600 bg-green-50 border border-green-200 rounded-xl p-4";
      case "error": return "text-red-600 bg-red-50 border border-red-200 rounded-xl p-4";
      default: return "text-gray-600 bg-gray-50 border border-gray-200 rounded-xl p-4";
    }
  };

  // Toggle password visibility
  const toggleNewPasswordVisibility = () => setShowNewPassword(!showNewPassword);
  const toggleConfirmPasswordVisibility = () => setShowConfirmPassword(!showConfirmPassword);

  const tabs = [
    { id: "profile", label: "Admin Profile", icon: "👤" },
    { id: "notifications", label: "Notifications", icon: "📧" },
    { id: "password", label: "Password Setup", icon: "🔒" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 mb-2">
            Admin <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-800">Settings</span>
          </h1>
          <p className="text-gray-600 text-base sm:text-lg">
            Manage your security administrator account
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
          {/* Updated Tabs - Added Notifications */}
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-4 sm:px-6 font-semibold border-b-2 transition-colors whitespace-nowrap flex-1 justify-center min-w-0 ${
                    activeTab === tab.id
                      ? "border-blue-600 text-blue-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <span className="text-base sm:text-lg">{tab.icon}</span>
                  <span className="text-xs sm:text-sm">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-8">
            {message.text && (
              <div className={`mb-6 ${getMessageColor(message.type)}`}>
                {message.text}
              </div>
            )}

            {/* Profile Settings */}
            {activeTab === "profile" && (
              <div className="max-w-md mx-auto">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Admin Profile</h2>
                <p className="text-gray-600 text-sm sm:text-base mb-6">
                  Update your display name and contact information
                </p>

                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Display Name
                    </label>
                    <input
                      type="text"
                      value={profileData.displayName}
                      onChange={(e) => setProfileData({...profileData, displayName: e.target.value})}
                      className="w-full border-2 border-gray-200 rounded-xl p-3 sm:p-4 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all duration-300 text-base"
                      placeholder="Security Admin"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      This name appears in the admin dashboard
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                      className="w-full border-2 border-gray-200 rounded-xl p-3 sm:p-4 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all duration-300 text-base"
                      placeholder="admin@futo.edu.ng"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Used for admin login and notifications
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition-all duration-300 ${
                      loading
                        ? "bg-gray-400 cursor-not-allowed text-white"
                        : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-xl"
                    }`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Saving...
                      </span>
                    ) : (
                      "💾 Save Profile"
                    )}
                  </button>
                </form>

                {/* Current Admin Info */}
                <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-blue-50 rounded-xl border border-blue-200">
                  <h3 className="font-semibold text-blue-900 mb-3">ℹ️ Current Admin Information</h3>
                  <div className="space-y-2 text-sm text-blue-800">
                    <p><strong>User ID:</strong> {auth.currentUser?.uid || "Not available"}</p>
                    <p><strong>Login Provider:</strong> {auth.currentUser?.providerId || "Email/Password"}</p>
                    <p><strong>Account Created:</strong> {auth.currentUser?.metadata.creationTime || "Unknown"}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Notification Email Settings */}
            {activeTab === "notifications" && (
              <div className="max-w-2xl mx-auto">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Notification Emails</h2>
                <p className="text-gray-600 text-sm sm:text-base mb-6">
                  Manage email addresses that receive emergency report notifications
                </p>

                {/* Add Email Form */}
                <div className="bg-blue-50 rounded-xl p-4 sm:p-6 border border-blue-200 mb-6">
                  <h3 className="font-semibold text-blue-900 mb-4">Add New Email</h3>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="Enter email address"
                      className="flex-1 border-2 border-gray-200 rounded-xl p-3 sm:p-4 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all duration-300 text-base"
                    />
                    <button
                      onClick={handleAddEmail}
                      disabled={loading}
                      className={`px-4 sm:px-6 py-3 sm:py-4 rounded-xl font-semibold transition-all duration-300 text-base ${
                        loading
                          ? "bg-gray-400 cursor-not-allowed text-white"
                          : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg"
                      }`}
                    >
                      {loading ? "Adding..." : "➕ Add"}
                    </button>
                  </div>
                </div>

                {/* Email List */}
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="bg-gray-50 px-4 sm:px-6 py-4 border-b border-gray-200">
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
                      Current Notification Emails ({notificationEmails.length})
                    </h3>
                  </div>
                  
                  <div className="divide-y divide-gray-200">
                    {notificationEmails.map((email, index) => (
                      <div key={email} className="flex items-center justify-between p-4 hover:bg-gray-50">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 bg-green-100 text-green-600 rounded-full text-xs sm:text-sm font-semibold">
                            {index + 1}
                          </span>
                          <div>
                            <p className="font-medium text-gray-900 text-sm sm:text-base">{email}</p>
                            <p className="text-xs text-gray-500">
                              {index === 0 ? "Primary recipient" : "BCC recipient"}
                            </p>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => handleRemoveEmail(email)}
                          disabled={loading || notificationEmails.length <= 1}
                          className={`p-2 rounded-lg transition-colors text-base ${
                            loading || notificationEmails.length <= 1
                              ? "text-gray-400 cursor-not-allowed"
                              : "text-red-600 hover:bg-red-50 hover:text-red-700"
                          }`}
                          title={notificationEmails.length <= 1 ? "Cannot remove the last email" : "Remove email"}
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Information Box */}
                <div className="mt-6 bg-green-50 rounded-xl p-4 sm:p-6 border border-green-200">
                  <h3 className="font-semibold text-green-900 mb-3 text-sm sm:text-base">ℹ️ How Notifications Work</h3>
                  <ul className="text-xs sm:text-sm text-green-800 space-y-2">
                    <li>• <strong>First email</strong> in the list is the primary recipient</li>
                    <li>• <strong>Additional emails</strong> receive BCC copies</li>
                    <li>• All emails receive real-time emergency report notifications</li>
                    <li>• Emails are updated immediately across the system</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Password Setup */}
            {activeTab === "password" && (
              <div className="max-w-md mx-auto">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Setup Admin Password</h2>
                <p className="text-gray-600 text-sm sm:text-base mb-6">
                  Set your initial admin password for secure login
                </p>

                <form onSubmit={handlePasswordSetup} className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={passwordData.newPassword}
                        onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                        className="w-full border-2 border-gray-200 rounded-xl p-3 sm:p-4 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all duration-300 pr-12 text-base placeholder-gray-400"
                        placeholder="New password"
                        required
                      />
                      <button
                        type="button"
                        onClick={toggleNewPasswordVisibility}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors p-1 text-lg"
                        aria-label={showNewPassword ? "Hide password" : "Show password"}
                      >
                        {showNewPassword ? "👁️" : "🔒"}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Must be at least 6 characters long
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={passwordData.confirmPassword}
                        onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                        className="w-full border-2 border-gray-200 rounded-xl p-3 sm:p-4 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition-all duration-300 pr-12 text-base placeholder-gray-400"
                        placeholder="Confirm password"
                        required
                      />
                      <button
                        type="button"
                        onClick={toggleConfirmPasswordVisibility}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors p-1 text-lg"
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      >
                        {showConfirmPassword ? "👁️" : "🔒"}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition-all duration-300 ${
                      loading
                        ? "bg-gray-400 cursor-not-allowed text-white"
                        : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-xl"
                    }`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Setting up password...
                      </span>
                    ) : (
                      "🔐 Set Admin Password"
                    )}
                  </button>
                </form>

                {/* Password Requirements */}
                <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-yellow-50 rounded-xl border border-yellow-200">
                  <h3 className="font-semibold text-yellow-900 mb-3 text-sm sm:text-base">⚠️ Important Security Notes</h3>
                  <ul className="text-xs sm:text-sm text-yellow-800 space-y-2">
                    <li>• This sets your initial admin password</li>
                    <li>• Use a strong, memorable password</li>
                    <li>• You'll use this to log into the admin dashboard</li>
                    <li>• Keep this password secure and confidential</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* System Information Footer */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl p-4 sm:p-6 shadow border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">🛡️ System Version</h3>
            <p className="text-gray-600 text-sm sm:text-base">CampusShield v2.1.0</p>
            <p className="text-xs text-gray-500">FUTO Security System</p>
          </div>

          <div className="bg-white rounded-xl p-4 sm:p-6 shadow border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">📧 Notifications</h3>
            <p className="text-gray-600 text-sm sm:text-base">{notificationEmails.length} Email(s)</p>
            <p className="text-xs text-gray-500">Real-time alerts</p>
          </div>

          <div className="bg-white rounded-xl p-4 sm:p-6 shadow border border-gray-200">
            <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">🔐 Authentication</h3>
            <p className="text-gray-600 text-sm sm:text-base">Firebase Auth</p>
            <p className="text-xs text-gray-500">Secure admin access</p>
          </div>
        </div>
      </div>
    </div>
  );
}