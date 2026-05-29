import { useState, useEffect } from "react";
import API from "../utils/api";
import toast from "react-hot-toast";
import { Plus, Trash2, BookOpen, Search, X, Image, AlignLeft, Layers, Type } from "lucide-react";

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "", level: "Beginner", description: "",
  });

  useEffect(() => { fetchCourses(); }, [page, search]);

  const fetchCourses = async () => {
    try {
      const res = await API.get(`/courses?page=${page}&limit=9&search=${search}`);
      setCourses(res.data.courses);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      toast.error("Failed to fetch courses");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("level", formData.level);
      data.append("description", formData.description);
      if (imageFile) data.append("image", imageFile);
      await API.post("/courses", data, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("Course created!");
      setShowForm(false);
      setFormData({ name: "", level: "Beginner", description: "" });
      setImageFile(null);
      setImagePreview(null);
      fetchCourses();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create course");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this course?")) return;
    try {
      await API.delete(`/courses/${id}`);
      toast.success("Course deleted");
      fetchCourses();
    } catch (error) {
      toast.error("Failed to delete course");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const levelStyles = {
    Beginner: { bg: "bg-emerald-50", text: "text-emerald-600", border: "border-emerald-200" },
    Intermediate: { bg: "bg-amber-50", text: "text-amber-600", border: "border-amber-200" },
    Advanced: { bg: "bg-rose-50", text: "text-rose-600", border: "border-rose-200" },
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <p className="text-sm text-slate-500 font-medium">Manage your course catalog and curriculum.</p>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
        >
          <Plus size={15} />
          <span>Add Course</span>
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-500/10 transition-all flex-1 max-w-sm">
          <Search size={15} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="text-sm font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none w-full"
          />
        </div>
        <span className="text-xs font-medium text-slate-400">Page {page}/{totalPages || 1}</span>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-2xl animate-shimmer"></div>
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <BookOpen size={24} className="text-slate-400" />
          </div>
          <p className="text-slate-700 font-semibold text-sm">No courses yet</p>
          <p className="text-xs text-slate-400 mt-1">Create your first course to begin.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.map((course) => {
              const level = levelStyles[course.level] || levelStyles.Beginner;
              return (
                <div key={course._id} className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300 group flex flex-col">
                  {/* Image */}
                  <div className="relative h-44 bg-slate-100 overflow-hidden">
                    <img src={course.image} alt={course.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <span className={`absolute top-3 left-3 text-[10px] font-semibold px-2.5 py-1 rounded-full border shadow-sm ${level.bg} ${level.text} ${level.border}`}>
                      {course.level}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-slate-800 text-[15px] leading-snug">{course.name}</h3>
                      <p className="text-slate-500 text-xs leading-relaxed mt-1.5 line-clamp-2">{course.description}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <span className="text-[10px] text-slate-400 font-medium">Catalog Item</span>
                      <button
                        onClick={() => handleDelete(course._id)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-red-500 hover:bg-red-50 px-2 py-1 rounded-lg transition-all"
                      >
                        <Trash2 size={12} />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 bg-white border border-slate-200/60 rounded-2xl">
              <span className="text-xs font-medium text-slate-400">Page {page} of {totalPages}</span>
              <div className="flex gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors">
                  Previous
                </button>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors">
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Course Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-lg shadow-2xl flex flex-col gap-5 relative animate-modal-in">
            <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
              <X size={18} />
            </button>

            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                  <BookOpen size={18} />
                </div>
                New Course
              </h3>
              <p className="text-xs text-slate-400 font-medium">Add a course with description and banner image.</p>
            </div>

            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600">Course Name</label>
                <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-400 focus-within:bg-white transition-all">
                  <Type size={14} className="text-slate-400 shrink-0" />
                  <input type="text" placeholder="e.g. Advanced React Patterns" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="w-full text-xs font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none" />
                </div>
              </div>

              {/* Level */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600">Skill Level</label>
                <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-400 focus-within:bg-white transition-all">
                  <Layers size={14} className="text-slate-400 shrink-0" />
                  <select value={formData.level} onChange={(e) => setFormData({ ...formData, level: e.target.value })} className="w-full text-xs font-medium text-slate-600 bg-transparent focus:outline-none cursor-pointer">
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600">Description</label>
                <div className="flex items-start gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-400 focus-within:bg-white transition-all">
                  <AlignLeft size={14} className="text-slate-400 mt-0.5 shrink-0" />
                  <textarea placeholder="What will students learn..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required rows={3} className="w-full text-xs font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none resize-none" />
                </div>
              </div>

              {/* Image upload */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600">Banner Image</label>
                <div className="relative flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-200 hover:border-indigo-300 rounded-2xl transition-colors cursor-pointer bg-slate-50/50">
                  <input type="file" accept="image/*" onChange={handleImageChange} required={!imagePreview} className="absolute inset-0 opacity-0 cursor-pointer" />
                  {imagePreview ? (
                    <div className="flex flex-col items-center gap-2">
                      <img src={imagePreview} alt="Preview" className="h-20 w-32 object-cover rounded-xl border border-slate-200 shadow-sm" />
                      <span className="text-[11px] text-slate-500 font-medium">{imageFile?.name}</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div className="p-2.5 rounded-xl bg-slate-100">
                        <Image size={20} className="text-slate-400" />
                      </div>
                      <span className="text-xs font-medium text-slate-500">Click to upload</span>
                      <span className="text-[10px] text-slate-400">JPG, PNG, WEBP</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100 justify-end">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl text-xs font-semibold transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 active:scale-95">
                  {submitting ? "Creating..." : "Create Course"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;
