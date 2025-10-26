// @ts-nocheck
import * as functions from "firebase-functions";
import * as nodemailer from "nodemailer";
// ✅ Gmail setup — your app email
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "campuscrisisfuto@gmail.com", // your Gmail
    pass: "lemjvlkgwyxfcexe", // your App Password (the 16-char code)
  },
});

// 📩 Cloud Function — triggered when a new report is created
export const sendReportAlert = functions.firestore
  .document("reports/{reportId}")
  .onCreate(async (snap, context) => {
    const data = snap.data();

    const mailOptions = {
      from: "Campus Crisis FUTO <campuscrisisfuto@gmail.com>",
      to: "chikafavourchisom@gmail.com", // you can replace with admin email or multiple like: "admin1@gmail.com, admin2@gmail.com"
      subject: `🚨 New Emergency Report: ${data.category}`,
      html: `
        <h2>🚨 New Campus Emergency Report</h2>
        <p><strong>Category:</strong> ${data.category}</p>
        <p><strong>Description:</strong> ${data.description}</p>
        <p><strong>Status:</strong> ${data.status}</p>
        <p><strong>Anonymous:</strong> ${data.isAnonymous ? "Yes" : "No"}</p>
        <br/>
        <a href="https://campus-crisis-admin.vercel.app/admin/livefeed"
           style="padding:10px 20px;background:#007BFF;color:white;text-decoration:none;border-radius:5px;">
           View in Dashboard
        </a>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log("✅ Email alert sent successfully!");
    } catch (error) {
      console.error("❌ Error sending email:", error);
    }
  });