"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/views/Header";
import Footer from "@/views/Footer";

export default function Custom404() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/");
    }, 5000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <>
      <Header />
      <div className="flex flex-col min-h-screen bg-gradient-to-b from-white to-gray-100 text-black">
        {/* Main Content */}
        <main className="flex flex-grow flex-col items-center justify-center text-center px-6">
          {/* Animated number */}
          <h1 className="text-[120px] font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-indigo-700 animate-pulse">
            404
          </h1>

          {/* Fun illustration */}
          <p className="text-6xl mb-6">🧭</p>

          {/* Message */}
          <h2 className="text-2xl font-semibold">Oops! Page not found</h2>
          <p className="text-gray-500 mt-2">
            We couldn’t find the page you’re looking for.
          </p>

          {/* Redirect notice */}
          <p className="text-sm mt-4 text-gray-400">
            Redirecting you to the homepage in{" "}
            <span className="font-semibold text-blue-600">5 seconds</span>...
          </p>

          {/* Manual button */}
          {/* <button
            onClick={() => router.push("/")}
            className="mt-6 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-md transition-all"
          >
            Go Home Now
          </button> */}
        </main>

        {/* Footer */}
        <Footer />
        <footer className="bg-gray-900 py-4 px-6 text-center text-sm text-gray-400">
          © {new Date().getFullYear()} My Website. All rights reserved.
        </footer>
      </div>
    </>
  );
}
