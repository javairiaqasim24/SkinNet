import React from "react";
import {
  ShieldCheck,
  Zap,
  Users,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { motion } from "motion/react";

export default function LandingPage() {
  const features = [
    {
      title: "AI Skin Analysis",
      desc: "Upload a photo and get instant AI-powered screening for common skin conditions.",
      icon: ShieldCheck,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Community Support",
      desc: "Connect with others sharing similar skin journeys, treatments, and success stories.",
      icon: Users,
      color: "bg-cyan-100 text-cyan-600",
    },
    {
      title: "AI Health Assistant",
      desc: "Get personalized answers and treatment summaries from our medical-trained AI.",
      icon: MessageSquare,
      color: "bg-emerald-100 text-emerald-600",
    },
  ];

  return (
    <div className="bg-white min-h-screen overflow-x-hidden">
      {/* Header */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-[#2563EB] w-8 h-8" />
          <span className="font-bold text-2xl text-gray-900 tracking-tight">
            SkinNet
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-gray-600">
          <a
            href="#features"
            className="hover:text-[#2563EB] transition-colors"
          >
            Features
          </a>
          <a
            href="/community"
            className="hover:text-[#2563EB] transition-colors"
          >
            Community
          </a>
          <a
            href="/account/signin"
            className="hover:text-[#2563EB] transition-colors"
          >
            Sign In
          </a>
          <a
            href="/account/signup"
            className="px-5 py-2.5 bg-[#2563EB] text-white rounded-full hover:bg-[#1D4ED8] transition-all shadow-lg shadow-[#2563EB]/20"
          >
            Get Started
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 py-20 md:py-32 max-w-7xl mx-auto text-center overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-[#2563EB] text-sm font-bold mb-8">
            <Zap size={16} />
            <span>AI-Powered Dermatology Assistant</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight font-serif">
            Intelligent Care for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2563EB] to-[#06B6D4]">
              Your Skin Health
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            SkinNet combines advanced Computer Vision with a supportive
            community to help you monitor, manage, and understand your skin
            conditions better.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/account/signup"
              className="w-full sm:w-auto px-8 py-4 bg-[#2563EB] text-white rounded-full font-bold text-lg hover:bg-[#1D4ED8] transition-all shadow-xl shadow-[#2563EB]/30 flex items-center justify-center gap-2"
            >
              Start AI Screening <ArrowRight size={20} />
            </a>
            <a
              href="/community"
              className="w-full sm:w-auto px-8 py-4 bg-white text-gray-900 rounded-full font-bold text-lg border border-gray-200 hover:border-[#2563EB] transition-all flex items-center justify-center gap-2"
            >
              Explore Community
            </a>
          </div>

          <p className="mt-8 text-xs text-red-500 font-medium max-w-lg mx-auto">
            Note: SkinNet results are AI-generated and should not be considered
            medical advice. Always consult a dermatologist for professional
            diagnosis.
          </p>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="bg-[#F8FAFC] py-24 px-6">
        <div className="max-w-7xl mx-auto text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Why Choose SkinNet?
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Our platform provides comprehensive tools designed to empower you on
            your journey to healthier skin.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-xl transition-all"
            >
              <div
                className={`w-14 h-14 ${f.color} rounded-2xl flex items-center justify-center mb-6`}
              >
                <f.icon size={28} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {f.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-[#2563EB] w-6 h-6" />
            <span className="font-bold text-xl text-gray-900">SkinNet</span>
          </div>
          <p className="text-gray-500 text-sm">
            &copy; 2026 SkinNet. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-[#2563EB]">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-[#2563EB]">
              Terms of Service
            </a>
            <a href="#" className="hover:text-[#2563EB]">
              Medical Disclaimer
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
