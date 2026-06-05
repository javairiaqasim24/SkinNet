import React, { useState, useRef, useCallback } from "react";
import {
  Camera,
  Upload,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  ChevronRight,
} from "lucide-react";
import useUpload from "@/utils/useUpload";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

export default function ScreeningPage() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const queryClient = useQueryClient();
  const [upload, { loading: uploading }] = useUpload();

  const screeningMutation = useMutation({
    mutationFn: async (imageUrl) => {
      const res = await fetch("/api/screening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl }),
      });
      if (!res.ok) throw new Error("Analysis failed");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Analysis complete");
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      toast.error("Could not access camera");
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      const context = canvas.getContext("2d");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg");
      setSelectedImage(dataUrl);
      stopCamera();
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;
    const tracks = stream?.getTracks();
    tracks?.forEach((track) => track.stop());
    setIsCameraActive(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setSelectedImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    try {
      // First upload to get a stable URL
      const { url, error } = await upload({ base64: selectedImage });
      if (error) throw new Error(error);

      screeningMutation.mutate(url);
    } catch (err) {
      toast.error("Upload failed");
    }
  };

  return (
    <div className="p-6 lg:p-10 max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900 font-serif">
          AI Skin Screening
        </h1>
        <p className="text-gray-500 max-w-xl mx-auto">
          Get instant screening for skin conditions using our advanced AI.
          Upload a clear photo of the affected area.
        </p>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
        {/* Upload / Capture Area */}
        {!selectedImage && !isCameraActive && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button
              onClick={startCamera}
              className="group flex flex-col items-center justify-center p-10 border-2 border-dashed border-gray-200 rounded-2xl hover:border-[#2563EB] hover:bg-[#2563EB]/5 transition-all"
            >
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Camera className="text-[#2563EB]" size={32} />
              </div>
              <span className="font-bold text-gray-900">Take Photo</span>
              <span className="text-sm text-gray-500">Use your webcam</span>
            </button>

            <label className="group flex flex-col items-center justify-center p-10 border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:border-[#06B6D4] hover:bg-[#06B6D4]/5 transition-all">
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileUpload}
              />
              <div className="w-16 h-16 bg-cyan-50 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Upload className="text-[#06B6D4]" size={32} />
              </div>
              <span className="font-bold text-gray-900">Upload Image</span>
              <span className="text-sm text-gray-500">From your files</span>
            </label>
          </div>
        )}

        {/* Camera View */}
        {isCameraActive && (
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border-4 border-white shadow-xl">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-6 inset-x-0 flex justify-center gap-4">
              <button
                onClick={capturePhoto}
                className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
              >
                <div className="w-12 h-12 border-4 border-[#2563EB] rounded-full" />
              </button>
              <button
                onClick={stopCamera}
                className="px-6 py-2 bg-red-600 text-white rounded-full font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Selected Image Preview */}
        {selectedImage && !screeningMutation.data && (
          <div className="space-y-6">
            <div className="relative aspect-video max-h-[400px] rounded-2xl overflow-hidden border-4 border-white shadow-xl mx-auto">
              <img
                src={selectedImage}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute top-4 right-4 p-2 bg-white/90 rounded-full shadow-md text-gray-600 hover:text-red-600"
              >
                <RefreshCw size={20} />
              </button>
            </div>

            <div className="flex flex-col items-center gap-4">
              <button
                onClick={handleAnalyze}
                disabled={uploading || screeningMutation.isPending}
                className="w-full max-w-sm py-4 bg-[#2563EB] text-white rounded-xl font-bold text-lg shadow-lg shadow-[#2563EB]/20 hover:bg-[#1D4ED8] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {uploading || screeningMutation.isPending ? (
                  <>
                    <RefreshCw className="animate-spin" size={20} />
                    Analyzing Skin...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={24} />
                    Run AI Analysis
                  </>
                )}
              </button>
              <p className="text-xs text-gray-400 text-center italic">
                By proceeding, you agree that this is not medical advice.
              </p>
            </div>
          </div>
        )}

        {/* Results Display */}
        {screeningMutation.data && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <img
                src={selectedImage}
                alt="Analyzed"
                className="w-full md:w-1/3 aspect-square rounded-2xl object-cover border-4 border-white shadow-lg"
              />
              <div className="flex-1 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                      Condition Detected
                    </h2>
                    <p className="text-3xl font-bold text-gray-900">
                      {screeningMutation.data.condition_detected}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                      Confidence
                    </p>
                    <p className="text-3xl font-bold text-[#2563EB]">
                      {(screeningMutation.data.confidence_score * 100).toFixed(
                        0,
                      )}
                      %
                    </p>
                  </div>
                </div>

                <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex gap-3">
                  <AlertCircle className="text-red-600 shrink-0" size={20} />
                  <p className="text-sm text-red-700 leading-relaxed">
                    <strong>Medical Disclaimer:</strong>{" "}
                    {screeningMutation.data.ai_analysis.disclaimer}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 p-6 rounded-2xl">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  Visible Symptoms
                </h3>
                <ul className="space-y-2">
                  {screeningMutation.data.ai_analysis.symptoms.map((s, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-sm text-gray-600"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />{" "}
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-gray-50 p-6 rounded-2xl">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-[#EF4444]">
                  Precautions
                </h3>
                <ul className="space-y-2">
                  {screeningMutation.data.ai_analysis.precautions.map(
                    (p, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 text-sm text-gray-600"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500" />{" "}
                        {p}
                      </li>
                    ),
                  )}
                </ul>
              </div>

              <div className="bg-gray-50 p-6 rounded-2xl">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2 text-[#10B981]">
                  Suggested Care
                </h3>
                <ul className="space-y-2">
                  {screeningMutation.data.ai_analysis.treatments.map((t, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-sm text-gray-600"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />{" "}
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => {
                  setSelectedImage(null);
                  screeningMutation.reset();
                }}
                className="flex-1 py-3 border border-gray-200 rounded-xl font-bold hover:bg-gray-50 transition-all"
              >
                New Scan
              </button>
              <a
                href="/community"
                className="flex-1 py-3 bg-[#06B6D4] text-white rounded-xl font-bold text-center hover:bg-[#0891B2] transition-all flex items-center justify-center gap-2"
              >
                Ask Community <ChevronRight size={18} />
              </a>
            </div>
          </motion.div>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
