import { useState, useEffect } from "react";
import API from "../utils/api";
import toast from "react-hot-toast";
import { Plus, Trash2, Users, Search, Mail, Key, User, Calendar, X } from "lucide-react";

const Instructors = () => {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchInstructors();
  }, [page]);

  const fetchInstructors = async () => {
    try {
      const res = await API.get(`/instructors?page=${page}&limit=10`);
      setInstructors(res.data.instructors);
      setTotalPages(res.data.totalPages);
    } catch (error) {
      toast.error("Failed to fetch instructors");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await API.post("/instructors", formData);
      toast.success("Instructor created!");
      setShowForm(false);
      setFormData({ name: "", email: "", password: "" });
      fetchInstructors();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create instructor");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this instructor?")) return;

    try {
      await API.delete(`/instructors/${id}`);
      toast.success("Instructor deleted");
      fetchInstructors();
    } catch (error) {
      toast.error("Failed to delete instructor");
    }
  };

  // Filter instructors locally based on search query
  const filteredInstructors = instructors.filter(inst => 
    inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inst.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Instructors</h1>
          <p className="text-xs text-slate-500 font-medium">Manage and onboard instructors for your scheduling dashboard.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-slate-950 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus size={16} />
          <span>Add Instructor</span>
        </button>
      </div>

      {/* Control Bar (Search & Stats) */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-slate-50/50 p-2 rounded-2xl border border-slate-100">
        <div className="relative flex items-center bg-white rounded-xl border border-slate-200 px-3 py-1.5 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
          <Search size={14} className="text-slate-400 mr-2" />
          <input
            type="text"
            placeholder="Search instructors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-xs font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none w-full sm:w-64"
          />
        </div>
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">
          Total Found: {filteredInstructors.length}
        </div>
      </div>

      {/* Main List */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="text-slate-400 text-sm font-semibold animate-pulse">Loading instructors...</div>
        </div>
      ) : filteredInstructors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-sm">
          <Users size={36} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-700 font-bold text-sm">No instructors found</p>
          <p className="text-xs text-slate-400 mt-1 font-medium">Add a new instructor to begin scheduling lectures.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-slate-400">
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider">Instructor Details</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider">Email Address</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider">Registration Date</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredInstructors.map((instructor) => (
                  <tr key={instructor._id} className="hover:bg-slate-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 font-bold text-xs flex items-center justify-center border border-purple-100">
                          {instructor.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-800 text-xs">{instructor.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-500">
                      {instructor.email}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={12} />
                        <span>{new Date(instructor.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(instructor._id)}
                        className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-all cursor-pointer"
                        title="Delete Instructor"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/20 select-none">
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
          <div className="bg-white rounded-3xl border border-slate-200 p-6 w-full max-w-md shadow-2xl flex flex-col gap-5 relative animate-in fade-in zoom-in duration-200">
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
                <Users className="text-indigo-600" size={20} />
                <span>Add New Instructor</span>
              </h3>
              <p className="text-xs text-slate-400 font-medium">Create credentials for the instructor to log into their dashboard portal.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              {/* Instructor Name */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                  <User size={14} className="text-slate-400 mr-2 shrink-0" />
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full text-xs font-semibold text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Instructor Email */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                  <Mail size={14} className="text-slate-400 mr-2 shrink-0" />
                  <input
                    type="email"
                    placeholder="e.g. john@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full text-xs font-semibold text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Access Password</label>
                <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                  <Key size={14} className="text-slate-400 mr-2 shrink-0" />
                  <input
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    className="w-full text-xs font-semibold text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none"
                  />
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
                  {submitting ? "Adding..." : "Onboard"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Instructors;
