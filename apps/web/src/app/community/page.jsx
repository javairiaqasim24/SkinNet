import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  MessageSquare,
  Heart,
  Plus,
  Search,
  Tag,
  Image as ImageIcon,
  Send,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import useUpload from "@/utils/useUpload";

export default function CommunityPage() {
  const [filterTag, setFilterTag] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const [upload] = useUpload();

  // New Post State
  const [newPost, setNewPost] = useState({
    title: "",
    content: "",
    disease_tag: "Acne",
    images: [],
  });

  const { data: posts, isLoading } = useQuery({
    queryKey: ["posts", filterTag],
    queryFn: async () => {
      const res = await fetch(
        `/api/posts${filterTag ? `?tag=${filterTag}` : ""}`,
      );
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json();
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (postData) => {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      });
      if (!res.ok) throw new Error("Failed to create post");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      setIsCreateModalOpen(false);
      setNewPost({ title: "", content: "", disease_tag: "Acne", images: [] });
      toast.success("Post shared with community!");
    },
  });

  const tags = [
    "Acne",
    "Eczema",
    "Psoriasis",
    "Rosacea",
    "Vitiligo",
    "General",
  ];

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 font-serif">
            Community Feed
          </h1>
          <p className="text-gray-500">
            Connect, share, and learn from other's experiences.
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="bg-[#2563EB] text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-[#2563EB]/20 hover:bg-[#1D4ED8] transition-all flex items-center justify-center gap-2"
        >
          <Plus size={20} /> Share Experience
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
        <button
          onClick={() => setFilterTag("")}
          className={`px-6 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${!filterTag ? "bg-[#2563EB] text-white shadow-md" : "bg-white text-gray-600 border border-gray-100 hover:border-[#2563EB]"}`}
        >
          All Stories
        </button>
        {tags.map((tag) => (
          <button
            key={tag}
            onClick={() => setFilterTag(tag)}
            className={`px-6 py-2 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${filterTag === tag ? "bg-[#2563EB] text-white shadow-md" : "bg-white text-gray-600 border border-gray-100 hover:border-[#2563EB]"}`}
          >
            #{tag}
          </button>
        ))}
      </div>

      {/* Post List */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#2563EB]"></div>
          </div>
        ) : posts?.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed">
            <Users className="mx-auto text-gray-300 mb-4" size={48} />
            <p className="text-gray-500">
              No stories shared yet in this category.
            </p>
          </div>
        ) : (
          posts?.map((post, i) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={post.author_image || "/default-avatar.png"}
                      alt={post.author_name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-bold text-gray-900">
                        {post.author_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(post.created_at).toLocaleDateString()} • #
                        {post.disease_tag}
                      </p>
                    </div>
                  </div>
                </div>

                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  {post.title}
                </h2>
                <p className="text-gray-600 mb-4 whitespace-pre-wrap leading-relaxed">
                  {post.content}
                </p>

                {post.images?.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {post.images.map((img, idx) => (
                      <img
                        key={idx}
                        src={img}
                        alt="Post"
                        className="w-full aspect-video object-cover rounded-xl"
                      />
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-6 pt-4 border-t border-gray-50">
                  <button className="flex items-center gap-2 text-gray-500 hover:text-red-500 transition-colors">
                    <Heart size={20} />
                    <span className="text-sm font-semibold">
                      {post.likes_count}
                    </span>
                  </button>
                  <button className="flex items-center gap-2 text-gray-500 hover:text-[#2563EB] transition-colors">
                    <MessageSquare size={20} />
                    <span className="text-sm font-semibold">
                      {post.comments_count}
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Create Post Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-900">
                  Share Your Journey
                </h2>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Condition
                  </label>
                  <select
                    className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-[#2563EB]"
                    value={newPost.disease_tag}
                    onChange={(e) =>
                      setNewPost({ ...newPost, disease_tag: e.target.value })
                    }
                  >
                    {tags.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Post Title
                  </label>
                  <input
                    type="text"
                    placeholder="E.g., My 3-month acne recovery journey"
                    className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-[#2563EB]"
                    value={newPost.title}
                    onChange={(e) =>
                      setNewPost({ ...newPost, title: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Content
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Describe your symptoms, treatment used, and results..."
                    className="w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-[#2563EB] resize-none"
                    value={newPost.content}
                    onChange={(e) =>
                      setNewPost({ ...newPost, content: e.target.value })
                    }
                  />
                </div>

                <div className="flex gap-4">
                  <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl text-gray-600 hover:bg-gray-200 transition-colors">
                    <ImageIcon size={20} />
                    <span className="text-sm font-semibold">Add Photos</span>
                  </button>
                </div>
              </div>

              <div className="p-6 border-t flex gap-4">
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 py-3 font-bold text-gray-500 hover:bg-gray-50 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => createPostMutation.mutate(newPost)}
                  disabled={
                    createPostMutation.isPending ||
                    !newPost.title ||
                    !newPost.content
                  }
                  className="flex-1 py-3 bg-[#2563EB] text-white font-bold rounded-xl shadow-lg shadow-[#2563EB]/20 hover:bg-[#1D4ED8] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send size={18} />
                  Post Story
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
