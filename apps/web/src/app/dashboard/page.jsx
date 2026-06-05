import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ShieldCheck,
  Activity,
  Users,
  ArrowUpRight,
  Calendar,
  Clock,
  ExternalLink,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { motion } from "motion/react";

export default function Dashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/dashboard");
      if (!res.ok) throw new Error("Failed to fetch dashboard data");
      return res.json();
    },
  });

  if (isLoading)
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#2563EB]"></div>
      </div>
    );

  if (error)
    return (
      <div className="p-8 text-center text-red-500">Error: {error.message}</div>
    );

  const stats = [
    {
      label: "Total Screenings",
      value: data.stats.totalScreenings,
      icon: ShieldCheck,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      label: "Treatment Progress",
      value: "78%",
      icon: Activity,
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
    {
      label: "Community Posts",
      value: data.communityFeed.length,
      icon: Users,
      color: "text-cyan-600",
      bg: "bg-cyan-100",
    },
  ];

  const COLORS = ["#2563EB", "#06B6D4", "#10B981", "#F59E0B", "#EF4444"];

  return (
    <div className="p-6 lg:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Health Dashboard</h1>
          <p className="text-gray-500">
            Welcome back! Here's your skin health summary.
          </p>
        </div>
        <a
          href="/screening"
          className="bg-[#2563EB] text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-[#2563EB]/20 hover:bg-[#1D4ED8] transition-all flex items-center gap-2"
        >
          New AI Screening <ArrowUpRight size={18} />
        </a>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <motion.div
            key={stat.label}
            whileHover={{ y: -5 }}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Progress Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Activity className="text-emerald-500" size={20} />
            Recovery Progress
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.progressHistory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="logged_at" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="progress_percentage"
                  stroke="#10B981"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#10B981" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Screening Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <ShieldCheck className="text-blue-500" size={20} />
            Condition Distribution
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.stats.diseaseDistribution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="condition_detected" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count">
                  {data.stats.diseaseDistribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity & Community Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Screenings */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Clock className="text-blue-500" size={20} />
            Recent Screenings
          </h2>
          <div className="space-y-4">
            {data.recentScreenings.map((s) => (
              <div
                key={s.id}
                className="flex items-center gap-4 p-4 rounded-xl border border-gray-50 hover:bg-gray-50 transition-colors"
              >
                <img
                  src={s.image_url}
                  alt="Screening"
                  className="w-12 h-12 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {s.condition_detected}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {new Date(s.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-blue-600">
                    {(s.confidence_score * 100).toFixed(0)}% Match
                  </span>
                </div>
              </div>
            ))}
            {data.recentScreenings.length === 0 && (
              <p className="text-center py-10 text-gray-400">
                No screenings yet.
              </p>
            )}
          </div>
        </div>

        {/* Community Activity */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Users className="text-cyan-500" size={20} />
            Community Highlights
          </h2>
          <div className="space-y-4">
            {data.communityFeed.map((post) => (
              <div
                key={post.id}
                className="p-4 rounded-xl border border-gray-50 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2 mb-2">
                  <img
                    src={post.author_image || "/default-avatar.png"}
                    alt="Author"
                    className="w-6 h-6 rounded-full"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    {post.author_name}
                  </span>
                  <span className="text-xs text-gray-400">
                    • {new Date(post.created_at).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{post.title}</h3>
                <p className="text-sm text-gray-600 line-clamp-2">
                  {post.content}
                </p>
                <div className="mt-3 flex items-center gap-4">
                  <span className="px-2 py-1 rounded-md bg-blue-50 text-blue-600 text-xs font-semibold">
                    #{post.disease_tag}
                  </span>
                  <a
                    href={`/community/${post.id}`}
                    className="text-xs text-gray-400 flex items-center gap-1 hover:text-[#2563EB]"
                  >
                    Read more <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            ))}
            {data.communityFeed.length === 0 && (
              <p className="text-center py-10 text-gray-400">
                No community activity yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
