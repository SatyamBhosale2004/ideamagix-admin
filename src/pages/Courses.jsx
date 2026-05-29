import { useState, useEffect } from "react";
import API from "../utils/api";
import toast from "react-hot-toast";
import { Plus, Trash2, BookOpen, Search, Filter, X, Image, AlignLeft, Layers, Type } from "lucide-react";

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
    name: "",
    level: "Beginner",
    description: "",
  });

  useEffect(() => {
    fetchCourses();
  }, [page, search]);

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
      if (imageFile) {
        data.append("image", imageFile);
      }
      await API.post("/courses", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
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
    if (!window.confirm("Are you sure you want to delete this course?")) return;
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

  const getLevelBadgeStyle = (level) => {
    switch (level) {
      case "Beginner":
        return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "Intermediate":
        return "bg-amber-50 text-amber-600 border-amber-100";
      case "Advanced":
        return "bg-rose-50 text-rose-600 border-rose-100";
      default:
        return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Courses</h1>
          <p className="text-xs text-slate-500 font-medium">Manage and customize your courses curriculum and details.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-slate-950 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus size={16} />
          <span>Add Course</span>
        </button>
      </div>

      {/* Control Bar (Search & Filters) */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-slate-50/50 p-2 rounded-2xl border border-slate-100">
        <div className="relative flex items-center bg-white rounded-xl border border-slate-200 px-3 py-1.5 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
          <Search size={14} className="text-slate-400 mr-2" />
          <input
            type="text"
            placeholder="Search courses..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="text-xs font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none w-full sm:w-64"
          />
        </div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">
          Page {page} of {totalPages || 1}
        </div>
      </div>

      {/* Courses List Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-slate-400 text-sm font-semibold animate-pulse">Loading courses...</div>
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-sm">
          <BookOpen size={36} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-700 font-bold text-sm">No courses found</p>
          <p className="text-xs text-slate-400 mt-1 font-medium font-medium">Create a new course catalog to assign lectures.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.map((course) => (
              <div
                key={course._id}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
              >
                {/* Course Image Header */}
                <div className="relative h-40 bg-slate-100 overflow-hidden shrink-0">
                  <img
                    src={course.image}
                    alt={course.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span
                    className={`absolute top-3 left-3 text-[9px] font-bold px-2 py-0.5 rounded-full border shadow-sm ${getLevelBadgeStyle(
                      course.level
                    )}`}
                  >
                    {course.level}
                  </span>
                </div>

                {/* Course Content Details */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-bold text-slate-800 text-sm leading-snug truncate">
                      {course.name}
                    </h3>
                    <p className="text-slate-500 text-[11px] leading-relaxed line-clamp-3 font-medium">
                      {course.description}
                    </p>
                  </div>

                  {/* Actions footer */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-1.5">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                      Catalog Item
                    </span>
                    <button
                      onClick={() => handleDelete(course._id)}
                      className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-[10px] font-bold"
                    >
                      <Trash2 size={12} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border border-slate-200/80 bg-white rounded-2xl shadow-sm select-none">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Creation Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 w-full max-w-lg shadow-2xl flex flex-col gap-5 relative animate-in fade-in zoom-in duration-200">
            {/* Modal Close Button */}
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={18} />
            </button>

            {/* Modal Title */}
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <BookOpen className="text-indigo-600" size={20} />
                <span>Add New Course</span>
              </h3>
              <p className="text-xs text-slate-400 font-medium">Create a new course catalog item with descriptive text and cover art.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Course Name */}
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course Name</label>
                  <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                    <Type size={14} className="text-slate-400 mr-2 shrink-0" />
                    <input
                      type="text"
                      placeholder="e.g. Master React Native development"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="w-full text-xs font-semibold text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Level Selection */}
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Skill Level</label>
                  <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                    <Layers size={14} className="text-slate-400 mr-2 shrink-0" />
                    <select
                      value={formData.level}
                      onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                      className="w-full text-xs font-semibold text-slate-600 bg-transparent focus:outline-none cursor-pointer"
                    >
                      <option value="Beginner">Beginner Level</option>
                      <option value="Intermediate">Intermediate Level</option>
                      <option value="Advanced">Advanced Level</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</label>
                  <div className="relative flex items-start bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                    <AlignLeft size={14} className="text-slate-400 mr-2 mt-0.5 shrink-0" />
                    <textarea
                      placeholder="Explain what the students will master in this course..."
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                      rows={3}
                      className="w-full text-xs font-semibold text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none resize-none"
                    />
                  </div>
                </div>

                {/* File Upload Selector */}
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course Banner Image</label>
                  <div className="flex flex-col gap-3 p-4 border border-dashed border-slate-200 hover:bg-slate-50 rounded-2xl transition-all relative justify-center items-center text-center">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      required={!imagePreview}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    {imagePreview ? (
                      <div className="flex flex-col items-center gap-2">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="h-20 w-36 object-cover rounded-xl border border-slate-200"
                        />
                        <span className="text-[10px] text-slate-500 font-semibold truncate max-w-[200px]">
                          {imageFile?.name}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <Image size={24} />
                        <span className="text-xs font-semibold text-slate-500">Drag or click to upload banner image</span>
                        <span className="text-[9px] text-slate-400">Supports JPG, PNG, WEBP</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-4 border-t border-slate-100 pt-4 justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-slate-950/10 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? "Uploading..." : "Create Course"}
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
