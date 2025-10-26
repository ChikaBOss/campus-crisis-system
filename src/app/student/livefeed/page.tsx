"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";

interface Report {
  id: string;
  category: string;
  description: string;
  status: string;
  createdAt?: { seconds: number; nanoseconds: number };
}

export default function LiveFeedPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Firestore query (real-time listener)
    const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: Report[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Report[];

      setReports(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-lg">
      <h1 className="text-2xl font-bold text-center text-blue-700 mb-6">
        Live Emergency Feed
      </h1>

      {loading ? (
        <p className="text-center text-gray-500">Loading reports...</p>
      ) : reports.length === 0 ? (
        <p className="text-center text-gray-500">No reports yet...</p>
      ) : (
        <ul className="space-y-4">
          {reports.map((report) => (
            <li
              key={report.id}
              className="border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition"
            >
              <h2 className="font-semibold text-lg text-gray-800 capitalize">
                {report.category}
              </h2>
              <p className="text-gray-600 mt-1">{report.description}</p>
              <p
                className={`text-sm mt-2 font-medium ${
                  report.status === "new"
                    ? "text-red-600"
                    : report.status === "resolved"
                    ? "text-green-600"
                    : "text-gray-500"
                }`}
              >
                Status: {report.status}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {report.createdAt
                  ? new Date(report.createdAt.seconds * 1000).toLocaleString()
                  : "Just now"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}