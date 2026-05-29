import { useState, useEffect } from "react";
import API from "../utils/api";
import toast from "react-hot-toast";
import {
  Plus, Trash2, Calendar, Search, ChevronLeft, ChevronRight, X, Clock, BookOpen, User, GraduationCap
} from "lucide-react";

const Lectures = () => {
  const [lectures, setLectures] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const [formData, setFormData] = useState({
    course: "", instructor: "", title: "", date: "", time: "", batch: "",
  });

  useEffect(() => {
    fetchLectures();
    fetchDropdowns();
  }, []);

  const fetchLectures = async () => {
    try {
      const res = await API.get("/lectures?limit=200");
      setLectures(res.data.lectures);
    } catch (error) {
      toast.error("Failed to fetch lectures");
    } finally {
      setLoading(false);
    }
  };

  const fetchDropdowns = async () => {
    try {
      const [instRes, courseRes] = await Promise.all([
        API.get("/instructors?limit=100"),
        API.get("/courses?limit=100"),
      ]);
      setInstructors(instRes.data.instructors);
      setCourses(courseRes.data.courses);
    } catch (error) {
      console.error("Failed to load dropdowns");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post("/lectures", formData);
      toast.success("Lecture scheduled!");
      setShowForm(false);
      setFormData({ course: "", instructor: "", title: "", date: "", time: "", batch: "" });
      fetchLectures();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to schedule lecture");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Cancel this lecture?")) return;
    try {
      await API.delete(`/lectures/${id}`);
      toast.success("Lecture cancelled");
      fetchLectures();
    } catch (error) {
      toast.error("Failed to delete lecture");
    }
  };

  const getWeekDays = (offset = 0) => {
    const current = new Date();
    const day = current.getDay();
    const diff = current.getDate() - day + (day === 0 ? -6 : 1) + offset * 7;
    const monday = new Date(current.setDate(diff));
    const days = [];
    for (let i = 0; i < 7; i++) {
      const nextDay = new Date(monday);
      nextDay.setDate(monday.getDate() + i);
      days.push(nextDay);
    }
    return days;
  };

  const weekDays = getWeekDays(weekOffset);

  const formatDateRange = () => {
    const first = weekDays[0];
    const last = weekDays[6];
    const opts = { month: "short" };
    const fm = first.toLocaleDateString("en-US", opts);
    const lm = last.toLocaleDateString("en-US", opts);
    if (fm === lm) return `${first.getDate()} – ${last.getDate()} ${fm} ${first.getFullYear()}`;
    return `${first.getDate()} ${fm} – ${last.getDate()} ${lm} ${first.getFullYear()}`;
  };

  const currentMonthYear = () => weekDays[2].toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const isSameDay = (d1, d2) => {
    const a = new Date(d1), b = new Date(d2);
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  };

  const cardColors = [
    { bg: "bg-indigo-50", border: "border-indigo-200", text: "text-indigo-700", badge: "bg-indigo-100 text-indigo-600", dot: "bg-indigo-500" },
    { bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-700", badge: "bg-violet-100 text-violet-600", dot: "bg-violet-500" },
    { bg: "bg-cyan-50", border: "border-cyan-200", text: "text-cyan-700", badge: "bg-cyan-100 text-cyan-600", dot: "bg-cyan-500" },
    { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", badge: "bg-amber-100 text-amber-600", dot: "bg-amber-500" },
    { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", badge: "bg-emerald-100 text-emerald-600", dot: "bg-emerald-500" },
    { bg: "bg-rose-50", border: "border-rose-200", text: "text-rose-700", badge: "bg-rose-100 text-rose-600", dot: "bg-rose-500" },
  ];

  const filteredLectures = lectures.filter(l =>
    l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (l.course?.name && l.course.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (l.instructor?.name && l.instructor.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const timeSlots = ["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM", "4 PM", "5 PM"];

  const getLectureForSlot = (day, slotLabel) => {
    const dayLectures = filteredLectures.filter(l => isSameDay(l.date, day));
    return dayLectures.find(l => {
      if (!l.time) return false;
      const hour = parseInt(l.time.split(":")[0], 10);
      let label = hour === 0 ? "12 AM" : hour < 12 ? `${hour} AM` : hour === 12 ? "12 PM" : `${hour - 12} PM`;
      return label.toLowerCase() === slotLabel.toLowerCase();
    });
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-slate-900">{currentMonthYear()}</h2>
          <button
            onClick={() => setWeekOffset(0)}
            className="px-3 py-1.5 text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg transition-colors"
          >
            Today
          </button>
          <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white">
            <button onClick={() => setWeekOffset(p => p - 1)} className="p-2 hover:bg-slate-50 text-slate-500 transition-colors border-r border-slate-100">
              <ChevronLeft size={15} />
            </button>
            <button onClick={() => setWeekOffset(p => p + 1)} className="p-2 hover:bg-slate-50 text-slate-500 transition-colors">
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Date range badge */}
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg hidden sm:inline-flex items-center gap-1.5">
            <Calendar size={13} />
            {formatDateRange()}
          </span>

          {/* Search */}
          <div className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-500/10 transition-all">
            <Search size={14} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none w-32"
            />
          </div>

          {/* New Lecture */}
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
          >
            <Plus size={15} />
            <span>New Lecture</span>
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white border border-slate-200/60 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            {/* Day headers */}
            <div className="grid grid-cols-[72px_1fr] border-b border-slate-100">
              <div className="border-r border-slate-100"></div>
              <div className="grid grid-cols-7">
                {weekDays.map((day, i) => {
                  const isToday = isSameDay(day, new Date());
                  return (
                    <div key={i} className={`py-3 flex flex-col items-center gap-1 border-r border-slate-100 last:border-r-0 ${isToday ? "bg-indigo-50/50" : ""}`}>
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                        {day.toLocaleDateString("en-US", { weekday: "short" })}
                      </span>
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                        isToday ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30" : "text-slate-700"
                      }`}>
                        {day.getDate()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Time slots */}
            {loading ? (
              <div className="p-16 text-center">
                <div className="inline-flex items-center gap-2 text-sm text-slate-400 font-medium">
                  <svg className="animate-spin h-4 w-4 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Loading calendar...
                </div>
              </div>
            ) : (
              <div>
                {timeSlots.map((slot) => (
                  <div key={slot} className="grid grid-cols-[72px_1fr] border-b border-slate-50 last:border-b-0 min-h-[80px]">
                    <div className="pr-3 pt-2.5 text-right text-[11px] font-medium text-slate-400 border-r border-slate-100">
                      {slot}
                    </div>
                    <div className="grid grid-cols-7">
                      {weekDays.map((day, dayIndex) => {
                        const lecture = getLectureForSlot(day, slot);
                        const color = lecture ? cardColors[dayIndex % cardColors.length] : null;
                        const isToday = isSameDay(day, new Date());

                        return (
                          <div key={dayIndex} className={`p-1 min-h-[80px] border-r border-slate-50 last:border-r-0 relative group ${isToday ? "bg-indigo-50/20" : "hover:bg-slate-50/50"} transition-colors`}>
                            {lecture ? (
                              <div className={`h-full w-full p-2.5 rounded-xl border ${color.bg} ${color.border} flex flex-col justify-between transition-all hover:shadow-md cursor-default`}>
                                <div className="flex justify-between items-start">
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 mb-1">
                                      <div className={`w-1.5 h-1.5 rounded-full ${color.dot}`}></div>
                                      <h4 className={`font-semibold text-[11px] ${color.text} leading-tight truncate`}>
                                        {lecture.title}
                                      </h4>
                                    </div>
                                    <p className="text-[10px] text-slate-500 truncate">{lecture.course?.name || "—"}</p>
                                  </div>
                                  <button
                                    onClick={() => handleDelete(lecture._id)}
                                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all p-0.5 shrink-0"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>

                                <div className="flex items-center justify-between mt-auto pt-1.5">
                                  <span className="text-[9px] text-slate-500 font-medium truncate">
                                    {lecture.instructor?.name || "—"}
                                  </span>
                                  {lecture.batch && (
                                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-semibold ${color.badge}`}>
                                      {lecture.batch}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  let timeVal = "08:00";
                                  const matches = slot.match(/(\d+)\s*(AM|PM)/i);
                                  if (matches) {
                                    let hour = parseInt(matches[1], 10);
                                    const ampm = matches[2].toUpperCase();
                                    if (ampm === "PM" && hour !== 12) hour += 12;
                                    if (ampm === "AM" && hour === 12) hour = 0;
                                    timeVal = `${hour.toString().padStart(2, "0")}:00`;
                                  }
                                  setFormData({ ...formData, date: day.toISOString().split("T")[0], time: timeVal });
                                  setShowForm(true);
                                }}
                                className="absolute inset-0 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                              >
                                <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[9px] font-semibold shadow-lg pointer-events-none flex items-center gap-1">
                                  <Plus size={10} /> Schedule
                                </span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Schedule Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-lg shadow-2xl flex flex-col gap-5 relative animate-modal-in">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={18} />
            </button>

            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                  <Calendar size={18} />
                </div>
                Schedule Lecture
              </h3>
              <p className="text-xs text-slate-400 font-medium">Assign an instructor and pick a time slot.</p>
            </div>

            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Course */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-600">Course</label>
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-400 focus-within:bg-white transition-all">
                    <BookOpen size={14} className="text-slate-400 shrink-0" />
                    <select value={formData.course} onChange={(e) => setFormData({ ...formData, course: e.target.value })} required className="w-full text-xs font-medium text-slate-600 bg-transparent focus:outline-none cursor-pointer">
                      <option value="">Select Course</option>
                      {courses.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                {/* Instructor */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-600">Instructor</label>
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-400 focus-within:bg-white transition-all">
                    <User size={14} className="text-slate-400 shrink-0" />
                    <select value={formData.instructor} onChange={(e) => setFormData({ ...formData, instructor: e.target.value })} required className="w-full text-xs font-medium text-slate-600 bg-transparent focus:outline-none cursor-pointer">
                      <option value="">Select Instructor</option>
                      {instructors.map((i) => <option key={i._id} value={i._id}>{i.name}</option>)}
                    </select>
                  </div>
                </div>

                {/* Title */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-600">Lecture Title</label>
                  <input type="text" placeholder="e.g. Intro to React Hooks" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 placeholder-slate-400 focus:outline-none focus:border-indigo-400 focus:bg-white transition-all" />
                </div>

                {/* Batch */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-600">Batch</label>
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-400 focus-within:bg-white transition-all">
                    <GraduationCap size={14} className="text-slate-400 shrink-0" />
                    <input type="text" placeholder="e.g. Batch A" value={formData.batch} onChange={(e) => setFormData({ ...formData, batch: e.target.value })} required className="w-full text-xs font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none" />
                  </div>
                </div>

                {/* Time */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-600">Time</label>
                  <div className="flex items-center gap-2 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus-within:border-indigo-400 focus-within:bg-white transition-all">
                    <Clock size={14} className="text-slate-400 shrink-0" />
                    <input type="time" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} required className="w-full text-xs font-medium text-slate-600 bg-transparent focus:outline-none cursor-pointer" />
                  </div>
                </div>

                {/* Date */}
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-600">Date</label>
                  <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:outline-none focus:border-indigo-400 focus:bg-white transition-all cursor-pointer" />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-slate-100 justify-end">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl text-xs font-semibold transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 active:scale-95">
                  {submitting ? "Scheduling..." : "Schedule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Lectures;
