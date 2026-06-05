import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  LineChart as ChartIcon,
  Plus,
  Calendar,
  Activity,
  History,
  TrendingUp,
  Image as ImageIcon,
  CheckCircle2,
  X,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import useUpload from "@/utils/useUpload";

export default function ProgressTracker() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const [upload, { loading: uploading }] = useUpload();

  // New Log State
  const [newLog, setNewLog] = useState({
    condition_type: "Acne",
    progress_percentage: 50,
    notes: "",
    image_url: "",
    logged_at: new Date().toISOString().split("T")[0],
  });

  const { data: logs, isLoading } = useQuery({
    queryKey: ["progress-logs"],
    queryFn: async () => {
      const res = await fetch("/api/progress");
      if (!res.ok) throw new Error("Failed to fetch logs");
      return res.json();
    },
  });

  const createLogMutation = useMutation({
    mutationFn: async (logData) => {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(logData),
      });
      if (!res.ok) throw new Error("Failed to save log");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["progress-logs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setIsModalOpen(false);
      toast.success("Progress logged successfully");
    },
  });

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const { url, error } = await upload({ url: URL.createObjectURL(file) });
      if (error) toast.error("Upload failed");
      else setNewLog({ ...newLog, image_url: url });
    }
  };

  const chartData = logs
    ?.slice()
    .reverse()
    .map((l) => ({
      date: new Date(l.logged_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      progress: l.progress_percentage,
    }));

  return (
    <div className="p-6 lg:p-10 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 font-serif">
            Progress Tracker
          </h1>
          <p className="text-gray-500">
            Monitor your skin's healing journey over time.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#10B981] text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-[#10B981]/20 hover:bg-[#059669] transition-all flex items-center justify-center gap-2"
        >
          <Plus size={20} /> Log Today's Progress
        </button>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp className="text-[#10B981]" />
              Recovery Trend
            </h2>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient
                    id="colorProgress"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#F1F5F9"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="progress"
                  stroke="#10B981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorProgress)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#10B981] to-[#059669] p-8 rounded-3xl shadow-xl shadow-[#10B981]/20 text-white flex flex-col justify-between">
          <Activity size={48} className="opacity-20 absolute top-4 right-4" />
          <div>
            <p className="text-emerald-50 font-semibold mb-1">Current Status</p>
            <h3 className="text-3xl font-bold mb-4">Steady Progress</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/10">
                <CheckCircle2 size={20} />
                <span className="text-sm font-medium">12 Logs recorded</span>
              </div>
              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-xl border border-white/10">
                <Calendar size={20} />
                <span className="text-sm font-medium">Active for 3 weeks</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-emerald-100 mt-6 leading-relaxed">
            Consistent logging helps the AI identify patterns in your recovery
            and suggest better treatments.
          </p>
        </div>
      </div>

      {/* Log History Grid */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <History size={24} />
          Log History
        </h2>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#10B981]"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {logs?.map((log, i) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden group hover:shadow-md transition-shadow"
              >
                <div className="relative aspect-video">
                  <img
                    src={log.image_url}
                    alt="Progress"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur rounded-full text-xs font-bold text-emerald-600">
                    {log.progress_percentage}% Recovery
                  </div>
                </div>
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                      {log.logged_at}
                    </span>
                    <span className="text-xs font-bold px-2 py-1 bg-gray-100 rounded text-gray-600">
                      {log.condition_type}
                    </span>
                  </div>
                  <p className="text-gray-700 text-sm italic line-clamp-3">
                    "{log.notes || "No notes added."}"
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Log Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">
                  Log Progress
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Image Upload */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Today's Photo
                  </label>
                  {newLog.image_url ? (
                    <div className="relative aspect-video rounded-2xl overflow-hidden">
                      <img
                        src={newLog.image_url}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => setNewLog({ ...newLog, image_url: "" })}
                        className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow-md text-red-500"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center aspect-video border-2 border-dashed rounded-2xl cursor-pointer hover:bg-gray-50 transition-colors">
                      <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                      />
                      {uploading ? (
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#10B981]"></div>
                      ) : (
                        <>
                          <ImageIcon className="text-gray-400 mb-2" size={32} />
                          <span className="text-sm text-gray-500 font-medium">
                            Click to upload photo
                          </span>
                        </>
                      )}
                    </label>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">
                      Date
                    </label>
                    <input
                      type="date"
                      className="w-full rounded-xl border border-gray-200 p-3 outline-none"
                      value={newLog.logged_at}
                      onChange={(e) =>
                        setNewLog({ ...newLog, logged_at: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-gray-700">
                      Estimated Recovery
                    </label>
                    <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        className="flex-1 accent-[#10B981]"
                        value={newLog.progress_percentage}
                        onChange={(e) =>
                          setNewLog({
                            ...newLog,
                            progress_percentage: parseInt(e.target.value),
                          })
                        }
                      />
                      <span className="text-sm font-bold text-[#10B981] min-w-[3rem]">
                        {newLog.progress_percentage}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Notes
                  </label>
                  <textarea
                    rows={3}
                    placeholder="How does your skin feel today?"
                    className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-[#10B981] resize-none"
                    value={newLog.notes}
                    onChange={(e) =>
                      setNewLog({ ...newLog, notes: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="p-6 border-t flex gap-4">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => createLogMutation.mutate(newLog)}
                  disabled={createLogMutation.isPending || !newLog.image_url}
                  className="flex-1 py-3 bg-[#10B981] text-white font-bold rounded-xl shadow-lg shadow-[#10B981]/20 hover:bg-[#059669] transition-all disabled:opacity-50"
                >
                  Save Log
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
