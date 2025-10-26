"use client";

import { useState, useRef } from "react";
import { db, auth } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp, doc, getDoc } from "firebase/firestore";
import { signInAnonymously } from "firebase/auth";
import emailjs from "@emailjs/browser";
import Navbar from "./../../components/Navbar";
import Footer from "./../../components/Footer";

export default function ReportPage() {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [studentId, setStudentId] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ✅ Cloudinary credentials
  const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!;
  const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!;

  // ✅ EmailJS credentials
  const EMAILJS_SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!;
  const EMAILJS_TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!;
  const EMAILJS_PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!;

  const categories = [
    { value: "theft", label: "🚨 Theft/Burglary", description: "Stolen items, break-ins, robbery" },
    { value: "assault", label: "⚠️ Assault/Violence", description: "Physical attacks, fights, threats" },
    { value: "harassment", label: "🚫 Harassment", description: "Bullying, sexual harassment, stalking" },
    { value: "accident", label: "🏥 Accident/Injury", description: "Injuries, medical emergencies" },
    { value: "fire", label: "🔥 Fire Emergency", description: "Fire outbreak, smoke, electrical fire" },
    { value: "suspicious", label: "👀 Suspicious Activity", description: "Suspicious persons or activities" },
    { value: "facility", label: "🏛️ Facility Issue", description: "Building damage, safety hazards" },
    { value: "other", label: "📝 Other Emergency", description: "Any other emergency situation" },
  ];

  // ✅ Load admin emails from Firestore
  const loadAdminEmails = async (): Promise<string[]> => {
    try {
      const docRef = doc(db, "settings", "notifications");
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return docSnap.data().adminEmails || ['futocampusprotection@gmail.com'];
      }
      return ['futocampusprotection@gmail.com'];
    } catch (error) {
      console.error("Error loading admin emails:", error);
      return ['futocampusprotection@gmail.com'];
    }
  };

  // ✅ Validation functions
  const validatePhone = (phone: string): boolean => {
    return /^[\+]?[0-9\s\-\(\)]{10,15}$/.test(phone);
  };

  const validateEmail = (email: string): boolean => {
    if (!email) return true; // Email is optional
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // ✅ File Select Logic
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles) {
      const newFiles = Array.from(selectedFiles);

      const validFiles = newFiles.filter((file) => {
        if (file.size > 10 * 1024 * 1024) {
          alert(`File ${file.name} is too large. Maximum size is 10MB.`);
          return false;
        }
        if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
          alert(`File ${file.name} is not an image or video.`);
          return false;
        }
        return true;
      });

      setFiles((prev) => [...prev, ...validFiles].slice(0, 5)); // max 5 files
    }
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // ✅ Cloudinary Upload Logic with Video Support
  const uploadFiles = async (): Promise<string[]> => {
    const uploadPromises = files.map(async (file) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", UPLOAD_PRESET);
      
      if (file.type.startsWith("video/")) {
        formData.append("resource_type", "video");
      } else {
        formData.append("resource_type", "auto");
      }

      try {
        const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/upload`, {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`Upload failed for ${file.name}:`, errorText);
          throw new Error(`Upload failed for ${file.name}: ${response.status}`);
        }

        const data = await response.json();
        console.log(`Upload successful for ${file.name}:`, data);
        return data.secure_url;
      } catch (error) {
        console.error(`Error uploading ${file.name}:`, error);
        throw new Error(`Failed to upload ${file.name}`);
      }
    });

    return await Promise.all(uploadPromises);
  };

  // ✅ Updated Form Submit with Dynamic EmailJS
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!category || !description) {
      alert("Please select a category and provide a description!");
      return;
    }

    if (!isAnonymous) {
      if (!studentId.trim() || !regNumber.trim() || !phoneNumber.trim()) {
        alert("Please provide all required contact information when not reporting anonymously.");
        return;
      }

      if (!validatePhone(phoneNumber)) {
        alert("Please provide a valid phone number.");
        return;
      }

      if (email && !validateEmail(email)) {
        alert("Please provide a valid email address or leave it empty.");
        return;
      }
    }

    setLoading(true);

    try {
      // Sign in anonymously if needed
      const userCredential = auth.currentUser || (await signInAnonymously(auth));
      const user = 'user' in userCredential ? userCredential.user : userCredential;
      // Upload to Cloudinary
      let fileUrls: string[] = [];
      if (files.length > 0) {
        console.log("Starting file uploads...", files);
        fileUrls = await uploadFiles();
        console.log("Files uploaded successfully:", fileUrls);
      }

      // Save report in Firestore
      const reportData = {
        category,
        description,
        isAnonymous,
        // Include all contact info for non-anonymous reports
        ...(isAnonymous ? {} : {
          studentId: studentId.trim(),
          regNumber: regNumber.trim(),
          phoneNumber: phoneNumber.trim(),
          email: email.trim() || null,
        }),
        fileUrls,
        status: "new",
        createdAt: serverTimestamp(),
        userId: user.uid,
      };

      console.log("Saving to Firestore:", reportData);
      const docRef = await addDoc(collection(db, "reports"), reportData);
      console.log("Report saved with ID:", docRef.id);

      // 🔹 Load admin emails and send EmailJS Alert
      const adminEmails = await loadAdminEmails();
      console.log("📧 Sending to admin emails:", adminEmails);

      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          category: category,
          description: description,
          isAnonymous: isAnonymous ? "Yes" : "No",
          studentId: isAnonymous ? "Anonymous" : studentId,
          regNumber: isAnonymous ? "Anonymous" : regNumber,
          phoneNumber: isAnonymous ? "Anonymous" : phoneNumber,
          email: isAnonymous ? "Anonymous" : (email || "Not provided"),
          name: "Campus Crisis System",
          to_email: adminEmails[0], // First email as primary recipient
          bcc_emails: adminEmails.slice(1).join(','), // Rest as BCC
          reportId: docRef.id,
          timestamp: new Date().toLocaleString(),
        },
        EMAILJS_PUBLIC_KEY
      );

      console.log("📧 EmailJS alert sent successfully!");
      setCurrentStep(3);
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("Error submitting report. Please try again. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCategory("");
    setDescription("");
    setIsAnonymous(true);
    setStudentId("");
    setPhoneNumber("");
    setEmail("");
    setRegNumber("");
    setFiles([]);
    setCurrentStep(1);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ✅ File preview with video support
  const renderFilePreview = (file: File, index: number) => {
    if (file.type.startsWith("image/")) {
      return (
        <img
          src={URL.createObjectURL(file)}
          alt={`Preview ${index + 1}`}
          className="w-full h-24 object-cover rounded-lg"
        />
      );
    } else if (file.type.startsWith("video/")) {
      return (
        <div className="w-full h-24 bg-gray-800 rounded-lg flex items-center justify-center relative">
          <video 
            className="absolute inset-0 w-full h-full object-cover rounded-lg opacity-70"
            muted
          >
            <source src={URL.createObjectURL(file)} type={file.type} />
          </video>
          <div className="relative z-10 flex flex-col items-center">
            <span className="text-2xl text-white">🎥</span>
            <span className="text-white text-xs mt-1">Video</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-orange-50 py-12">
        <div className="max-w-2xl mx-auto px-6">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-black text-dark mb-4">
              Report{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                Emergency
              </span>
            </h1>
            <p className="text-gray-600 text-lg">
              Quickly report campus emergencies. Your report helps keep FUTO safe.
            </p>
          </div>

          {/* Steps */}
          <div className="flex justify-center mb-12">
            <div className="flex items-center space-x-8">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center border-2 font-bold transition-all duration-300 ${
                      currentStep >= step
                        ? "bg-primary border-primary text-white"
                        : "border-gray-300 text-gray-400"
                    }`}
                  >
                    {step}
                  </div>
                  {step < 3 && (
                    <div
                      className={`w-16 h-1 transition-all duration-300 ${
                        currentStep > step ? "bg-primary" : "bg-gray-300"
                      }`}
                    ></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 p-8 md:p-12">
            {currentStep === 1 && (
              <div className="text-center animate-slide-in">
                <div className="text-6xl mb-6">🚨</div>
                <h2 className="text-2xl font-bold text-dark mb-4">Ready to Report?</h2>
                <p className="text-gray-600 mb-8">
                  Your report will be sent directly to campus security for immediate action.
                </p>
                <button
                  onClick={() => setCurrentStep(2)}
                  className="bg-gradient-to-r from-primary to-accent text-accent px-12 py-4 rounded-xl font-bold text-lg hover:scale-105 transition-transform duration-300 shadow-lg"
                >
                  Start Report
                </button>
              </div>
            )}

            {currentStep === 2 && (
              <form onSubmit={handleSubmit} className="animate-slide-in">
                <h2 className="text-2xl font-bold text-dark mb-8 text-center">Emergency Details</h2>

                {/* Category */}
                <div className="mb-8">
                  <label className="block text-dark font-semibold mb-4 text-lg">
                    Emergency Type *
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {categories.map((cat) => (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => setCategory(cat.value)}
                        className={`p-4 rounded-xl border-2 text-left transition-all duration-300 ${
                          category === cat.value
                            ? "border-primary bg-blue-50 shadow-md"
                            : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                        }`}
                      >
                        <div className="font-semibold text-dark mb-1">{cat.label}</div>
                        <div className="text-sm text-gray-600">{cat.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div className="mb-8">
                  <label className="block text-dark font-semibold mb-4 text-lg">
                    What happened? *
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide details about the emergency (location, time, people involved, etc.)"
                    rows={6}
                    className="w-full border-2 border-gray-200 rounded-xl p-4 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300 resize-none"
                    required
                  />
                </div>

                {/* File Upload */}
                <div className="mb-8">
                  <label className="block text-dark font-semibold mb-4 text-lg">
                    Upload Evidence (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      multiple
                      accept="image/*,video/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-gray-100 hover:bg-gray-200 px-6 py-3 rounded-lg font-semibold transition-colors duration-300 mb-4"
                    >
                      📷 Add Photos/Videos
                    </button>
                    <p className="text-gray-600 text-sm">
                      Upload images or videos of the incident (Max 5 files, 10MB each)
                    </p>

                    {/* Previews */}
                    {files.length > 0 && (
                      <div className="mt-4">
                        <div className="flex items-center gap-2 mb-3 justify-center">
                          <span className="text-sm font-semibold text-gray-700">
                            {files.length} file{files.length > 1 ? 's' : ''} selected
                          </span>
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                            {files.filter(f => f.type.startsWith('image/')).length} image{files.filter(f => f.type.startsWith('image/')).length !== 1 ? 's' : ''}
                          </span>
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                            {files.filter(f => f.type.startsWith('video/')).length} video{files.filter(f => f.type.startsWith('video/')).length !== 1 ? 's' : ''}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                          {files.map((file, index) => (
                            <div key={index} className="relative group">
                              {renderFilePreview(file, index)}
                              <button
                                type="button"
                                onClick={() => removeFile(index)}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm hover:bg-red-600 transition-colors z-20"
                              >
                                ×
                              </button>
                              <p className="text-xs mt-1 truncate text-gray-600">{file.name}</p>
                              <p className="text-xs text-gray-400">
                                {(file.size / (1024 * 1024)).toFixed(1)}MB
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Anonymous Toggle */}
                <div className="mb-8">
                  <label className="flex items-center space-x-3 cursor-pointer mb-4">
                    <div className="relative">
                      <input
                        type="checkbox"
                        checked={isAnonymous}
                        onChange={(e) => setIsAnonymous(e.target.checked)}
                        className="sr-only"
                      />
                      <div
                        className={`w-12 h-6 rounded-full transition-colors duration-300 ${
                          isAnonymous ? "bg-primary" : "bg-gray-300"
                        }`}
                      ></div>
                      <div
                        className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${
                          isAnonymous
                            ? "transform translate-x-7"
                            : "transform translate-x-1"
                        }`}
                      ></div>
                    </div>
                    <span className="text-dark font-semibold text-lg">
                      Report Anonymously {isAnonymous ? "🔒" : "👤"}
                    </span>
                  </label>

                  {!isAnonymous && (
                    <div className="mt-4 ml-15 space-y-4">
                      <div>
                        <label className="block text-dark font-semibold mb-2">
                          Student ID *
                        </label>
                        <input
                          type="text"
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          placeholder="Enter your student identification number"
                          className="w-full border-2 border-gray-200 rounded-xl p-4 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                          required={!isAnonymous}
                        />
                      </div>

                      <div>
                        <label className="block text-dark font-semibold mb-2">
                          Registration Number *
                        </label>
                        <input
                          type="text"
                          value={regNumber}
                          onChange={(e) => setRegNumber(e.target.value)}
                          placeholder="Enter your registration number"
                          className="w-full border-2 border-gray-200 rounded-xl p-4 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                          required={!isAnonymous}
                        />
                      </div>

                      <div>
                        <label className="block text-dark font-semibold mb-2">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="Enter your phone number for follow-up"
                          className="w-full border-2 border-gray-200 rounded-xl p-4 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                          required={!isAnonymous}
                        />
                        <p className="text-gray-500 text-xs mt-1">
                          Format: +2348012345678 or 08012345678
                        </p>
                      </div>

                      <div>
                        <label className="block text-dark font-semibold mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email address (optional)"
                          className="w-full border-2 border-gray-200 rounded-xl p-4 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                        />
                        <p className="text-gray-500 text-xs mt-1">
                          We'll use this to send you updates about your report
                        </p>
                      </div>

                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-4">
                        <p className="text-blue-800 text-sm">
                          💡 <strong>Why we need this information:</strong> Your contact details help security 
                          follow up on your report, verify details, and provide updates on the situation.
                        </p>
                      </div>
                    </div>
                  )}

                  <p className="text-gray-600 text-sm mt-2 ml-15">
                    {isAnonymous
                      ? "Your identity will be completely hidden from security personnel"
                      : "Your identity will be visible to security for verification and follow-up"}
                  </p>
                </div>

                {/* Submit */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="flex-1 border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-300"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={
                      loading ||
                      !category ||
                      !description ||
                      (!isAnonymous && (!studentId || !regNumber || !phoneNumber))
                    }
                    className={`flex-1 px-8 py-4 rounded-xl font-bold text-lg transition-all duration-300 ${
                      loading ||
                      !category ||
                      !description ||
                      (!isAnonymous && (!studentId || !regNumber || !phoneNumber))
                        ? "bg-gray-400 cursor-not-allowed text-white"
                        : "bg-gradient-to-r from-primary to-accent text-accent hover:scale-105 shadow-lg"
                    }`}
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Submitting...
                      </span>
                    ) : (
                      "🚨 Submit Emergency Report"
                    )}
                  </button>
                </div>
              </form>
            )}

            {currentStep === 3 && (
              <div className="text-center animate-slide-in">
                <div className="text-6xl mb-6">✅</div>
                <h2 className="text-2xl font-bold text-dark mb-4">
                  Report Submitted!
                </h2>
                <p className="text-gray-600 mb-6">
                  Your emergency report has been sent to campus security.
                  They will respond as quickly as possible.
                </p>
                <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8">
                  <p className="text-green-800 font-semibold">
                    Stay safe and remain in a secure location if necessary.
                  </p>
                  {!isAnonymous && (
                    <p className="text-green-700 text-sm mt-2">
                      Security may contact you at {phoneNumber} for follow-up.
                    </p>
                  )}
                </div>
                <button
                  onClick={resetForm}
                  className="bg-primary text-white px-8 py-4 rounded-xl font-semibold hover:bg-primary-dark transition-colors duration-300"
                >
                  Submit Another Report
                </button>
              </div>
            )}
          </div>

          {/* Contact Info */}
          <div className="mt-8 text-center text-gray-600 text-sm">
            <p>
              For immediate danger, call Campus Security:{" "}
              <strong className="text-accent">+234 804 459 5885</strong>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}