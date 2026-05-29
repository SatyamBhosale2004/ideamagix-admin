import { useState, useEffect } from "react";
import API from "../utils/api";
import toast from "react-hot-toast";
import { Plus, Trash2, Users, Search, Mail, Key, User, X } from "lucide-react";

const Instructors = () => {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { fetchInstructors(); }, [page]);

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
      toast.success("Instructor added!");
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
    if (!window.confirm("Delete this instructor?")) return;
    try {
      await API.delete(`/instructors/${id}`);
      toast.success("Instructor deleted");
      fetchInstructors();
    } catch (error) {
      toast.error("Failed to delete instructor");
    }
  };

  const filteredInstructors = instructors.filter(inst =>
    inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    inst.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const avatarColors = [
    "from-blue-500 to-cyan-400",
    "from-violet-500 to-purple-400",
    "from-rose-500 to-pink-400",
    "from-amber-500 to-orange-400",
    "from-emerald-500 to-teal-400",
    "from-indigo-500 to-blue-400",
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <p className="text-sm text-slate-500 font-medium mt-1">Manage your teaching staff and credentials.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
        >
          <Plus size={15} />
          <span>Add Instructor</span>
        </button>
      </div>

      {/* Search bar */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-500/10 transition-all flex-1 max-w-sm">
          <Search size={15} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-sm font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none w-full"
          />
        </div>
        <span className="text-xs font-medium text-slate-400">{filteredInstructors.length} found</span>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl animate-shimmer"></div>
          ))}
        </div>
      ) : filteredInstructors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 p-16 text-center">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <Users size={24} className="text-slate-400" />
          </div>
          <p className="text-slate-700 font-semibold text-sm">No instructors yet</p>
          <p className="text-xs text-slate-400 mt-1">Add your first instructor to get started.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/60 overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-6 py-3.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Instructor</th>
                <th className="px-6 py-3.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-3.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInstructors.map((instructor, i) => (
                <tr key={instructor._id} className="border-b border-slate-50 last:border-b-0 hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-white text-xs font-bold shadow-md`}>
                        {instructor.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="font-semibold text-slate-800 text-[13px]">{instructor.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[13px] font-medium text-slate-500">{instructor.email}</td>
                  <td className="px-6 py-4 text-[13px] font-medium text-slate-400">
                    {new Date(instructor.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(instructor._id)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
              <span className="text-xs font-medium text-slate-400">
                Page {page} of {totalPages}
              </span>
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

      {/* Add Instructor Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-md shadow-2xl flex flex-col gap-5 relative animate-modal-in">
            <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
              <X size={18} />
            </button>

            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                  <Users size={18} />
                </div>
                Add Instructor
              </h3>
              <p className="text-xs text-slate-400 font-medium">Create login credentials for the instructor portal.</p>
            </div>

            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600">Full Name</label>
                <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-400 focus-within:bg-white transition-all">
                  <User size={14} className="text-slate-400 shrink-0" />
                  <input type="text" placeholder="e.g. John Doe" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required className="w-full text-xs font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600">Email Address</label>
                <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-400 focus-within:bg-white transition-all">
                  <Mail size={14} className="text-slate-400 shrink-0" />
                  <input type="email" placeholder="e.g. john@company.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required className="w-full text-xs font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none" />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-600">Password</label>
                <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-400 focus-within:bg-white transition-all">
                  <Key size={14} className="text-slate-400 shrink-0" />
                  <input type="password" placeholder="Min 6 characters" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required className="w-full text-xs font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none" />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100 justify-end">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl text-xs font-semibold transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 active:scale-95">
                  {submitting ? "Adding..." : "Add Instructor"}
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
