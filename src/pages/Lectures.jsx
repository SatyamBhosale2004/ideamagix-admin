import { useState, useEffect } from "react";
import API from "../utils/api";
import toast from "react-hot-toast";
import {
  Plus,
  Trash2,
  Calendar,
  Search,
  Filter,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  X,
  Clock,
  BookOpen,
  User,
  GraduationCap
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
    course: "",
    instructor: "",
    title: "",
    date: "",
    time: "",
    batch: "",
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
      toast.success("Lecture scheduled successfully!");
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
    if (!window.confirm("Are you sure you want to cancel this lecture schedule?")) return;
    try {
      await API.delete(`/lectures/${id}`);
      toast.success("Lecture cancelled");
      fetchLectures();
    } catch (error) {
      toast.error("Failed to delete lecture");
    }
  };

  // Compute days of current week based on offset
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
    const shadowLast = weekDays[6];
    const firstMonth = first.toLocaleDateString("en-US", { month: "short" });
    const lastMonth = shadowLast.toLocaleDateString("en-US", { month: "short" });
    
    if (firstMonth === lastMonth) {
      return `${first.getDate()} - ${shadowLast.getDate()} ${firstMonth} ${first.getFullYear()}`;
    }
    return `${first.getDate()} ${firstMonth} - ${shadowLast.getDate()} ${lastMonth} ${first.getFullYear()}`;
  };

  const currentMonthYear = () => {
    return weekDays[2].toLocaleDateString("en-US", { month: "long", year: "numeric" });
  };

  const isSameDay = (d1, d2) => {
    const date1 = new Date(d1);
    const date2 = new Date(d2);
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const getCardStyle = (index) => {
    const styles = [
      { bg: "bg-indigo-50/95 border-indigo-200 text-indigo-800", badge: "bg-indigo-100 text-indigo-700", line: "border-l-4 border-indigo-500" },
      { bg: "bg-purple-50/95 border-purple-200 text-purple-800", badge: "bg-purple-100 text-purple-700", line: "border-l-4 border-purple-500" },
      { bg: "bg-sky-50/95 border-sky-200 text-sky-800", badge: "bg-sky-100 text-sky-700", line: "border-l-4 border-sky-500" },
      { bg: "bg-emerald-50/95 border-emerald-200 text-emerald-800", badge: "bg-emerald-100 text-emerald-700", line: "border-l-4 border-emerald-500" },
    ];
    return styles[index % styles.length];
  };

  // Filter lectures based on search query
  const filteredLectures = lectures.filter(lecture => 
    lecture.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (lecture.course?.name && lecture.course.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (lecture.instructor?.name && lecture.instructor.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (lecture.batch && lecture.batch.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Hourly rows in calendar
  const timeSlots = ["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM"];

  // Match lecture to slot
  const getLectureForSlot = (day, slotLabel) => {
    const dayLectures = filteredLectures.filter(l => isSameDay(l.date, day));
    return dayLectures.find(l => {
      if (!l.time) return false;
      const [hourStr] = l.time.split(":");
      const hour = parseInt(hourStr, 10);
      
      let label = "";
      if (hour === 0) label = "12 AM";
      else if (hour < 12) label = `${hour} AM`;
      else if (hour === 12) label = "12 PM";
      else label = `${hour - 12} PM`;
      
      return label.toLowerCase() === slotLabel.toLowerCase();
    });
  };

  return (
    <div className="flex flex-col gap-6 select-none">
      {/* Calendar Header Row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Calendar</h1>
          <p className="text-xs text-slate-500 font-medium">Stay Organized and On Track with Your Personalized Calendar</p>
        </div>
        {/* Avatars + Invite Stack */}
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2">
            {["AL", "DT", "SB", "MK"].map((initial, i) => (
              <div
                key={i}
                className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600 shadow-sm"
              >
                {initial}
              </div>
            ))}
            <div className="w-8 h-8 rounded-full border-2 border-white bg-indigo-50 flex items-center justify-center text-[10px] font-bold text-indigo-600 shadow-sm">
              +20
            </div>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-semibold shadow-sm transition-all cursor-pointer">
            <UserPlus size={14} />
            <span>Invite</span>
          </button>
        </div>
      </div>

      {/* Tabs / Control Subheader */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 bg-slate-50/50 p-2 rounded-2xl border border-slate-100">
        {/* Left Sub-tabs list */}
        <div className="flex flex-wrap gap-1">
          {["All Scheduled", "Events", "Meetings", "Task Reminders"].map((tab, i) => (
            <button
              key={tab}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                i === 0
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-100/50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Filters and Actions */}
        <div className="flex items-center gap-2 self-end md:self-auto">
          {/* Search bar */}
          <div className="relative flex items-center bg-white rounded-xl border border-slate-200 px-3 py-1.5 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all">
            <Search size={14} className="text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Search lectures..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none w-36 sm:w-44"
            />
          </div>
          <button className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 hover:text-slate-700 shadow-sm cursor-pointer">
            <Filter size={14} />
          </button>
          <button className="p-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-500 hover:text-slate-700 shadow-sm cursor-pointer">
            <MoreHorizontal size={14} />
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer ml-1"
          >
            <Plus size={14} />
            <span>New</span>
          </button>
        </div>
      </div>

      {/* Date Switcher Controller */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        {/* Month Selector */}
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-bold text-slate-800">{currentMonthYear()}</h2>
          <button
            onClick={() => setWeekOffset(0)}
            className="px-3 py-1 text-[10px] font-bold bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 transition-all cursor-pointer"
          >
            Today
          </button>
          <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
            <button
              onClick={() => setWeekOffset(p => p - 1)}
              className="p-2 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer border-r border-slate-100"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => setWeekOffset(p => p + 1)}
              className="p-2 hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Mode Selector and Date Range Display */}
        <div className="flex items-center gap-4">
          {/* Segmented control */}
          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50">
            {["Day", "Week", "Month"].map((mode, i) => (
              <button
                key={mode}
                className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                  i === 1
                    ? "bg-white text-slate-800 shadow-sm"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Date string */}
          <div className="flex items-center gap-2 px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-xs font-bold text-slate-700 shadow-sm">
            <Calendar size={14} className="text-slate-400" />
            <span>{formatDateRange()}</span>
          </div>
        </div>
      </div>

      {/* Hourly Calendar Layout */}
      <div className="border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm bg-white">
        <div className="overflow-x-auto">
          <div className="min-w-[900px] flex flex-col">
            {/* Days of the Week Column Headers */}
            <div className="grid grid-cols-[80px_1fr] border-b border-slate-100 bg-slate-50/50">
              <div className="h-12 border-r border-slate-100"></div>
              <div className="grid grid-cols-7 divide-x divide-slate-100 text-center items-center">
                {weekDays.map((day, i) => {
                  const isToday = isSameDay(day, new Date());
                  return (
                    <div key={i} className="py-2 px-1 flex flex-col items-center gap-0.5">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                        {day.toLocaleDateString("en-US", { weekday: "short" })}
                      </span>
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          isToday
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "text-slate-700"
                        }`}
                      >
                        {day.getDate()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Time Rows and Grid Cells */}
            {loading ? (
              <div className="p-12 text-center text-slate-400">Loading Lectures...</div>
            ) : (
              <div className="flex flex-col divide-y divide-slate-100">
                {timeSlots.map((slot) => (
                  <div key={slot} className="grid grid-cols-[80px_1fr] min-h-[90px]">
                    {/* Time Label on Left */}
                    <div className="pr-3 pt-3 text-right text-[10px] font-bold text-slate-400 border-r border-slate-100">
                      {slot}
                    </div>

                    {/* Columns for the 7 Days of the Week */}
                    <div className="grid grid-cols-7 divide-x divide-slate-100">
                      {weekDays.map((day, dayIndex) => {
                        const lecture = getLectureForSlot(day, slot);
                        const cardStyle = lecture ? getCardStyle(dayIndex) : null;
                        
                        return (
                          <div key={dayIndex} className="p-1.5 min-h-[90px] relative bg-slate-50/5 hover:bg-slate-50/20 transition-colors group">
                            {lecture ? (
                              <div
                                className={`h-full w-full p-2 rounded-xl border text-[10px] transition-all shadow-sm hover:shadow flex flex-col justify-between ${cardStyle.bg} ${cardStyle.line}`}
                              >
                                <div className="flex justify-between items-start gap-1">
                                  <div className="flex flex-col gap-0.5">
                                    <h4 className="font-bold text-slate-800 leading-tight line-clamp-2">
                                      {lecture.title}
                                    </h4>
                                    <p className="text-[8px] text-slate-500 font-semibold truncate">
                                      {lecture.course?.name || "No Course"}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => handleDelete(lecture._id)}
                                    className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity cursor-pointer p-0.5 shrink-0"
                                    title="Cancel"
                                  >
                                    <Trash2 size={10} />
                                  </button>
                                </div>

                                <div className="flex items-center justify-between border-t border-slate-200/50 pt-1 mt-1">
                                  <div className="flex items-center gap-1 min-w-0">
                                    <div className="w-3.5 h-3.5 bg-slate-200 rounded-full flex items-center justify-center text-[7px] font-bold text-slate-600 shrink-0">
                                      {lecture.instructor?.name?.charAt(0) || "?"}
                                    </div>
                                    <span className="text-[8px] font-bold text-slate-600 truncate max-w-[55px]">
                                      {lecture.instructor?.name || "No Instructor"}
                                    </span>
                                  </div>
                                  {lecture.batch && (
                                    <span className={`px-1 rounded text-[7px] font-bold uppercase tracking-wider shrink-0 ${cardStyle.badge}`}>
                                      {lecture.batch}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  // Pre-fill date and time slot
                                  let timeVal = "08:00";
                                  const matches = slot.match(/(\d+)\s*(AM|PM)/i);
                                  if (matches) {
                                    let hour = parseInt(matches[1], 10);
                                    const ampm = matches[2].toUpperCase();
                                    if (ampm === "PM" && hour !== 12) hour += 12;
                                    if (ampm === "AM" && hour === 12) hour = 0;
                                    timeVal = `${hour.toString().padStart(2, "0")}:00`;
                                  }
                                  
                                  setFormData({
                                    ...formData,
                                    date: day.toISOString().split("T")[0],
                                    time: timeVal
                                  });
                                  setShowForm(true);
                                }}
                                className="absolute inset-0 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                              >
                                <span className="px-2 py-1 rounded bg-slate-950 text-white font-bold text-[8px] tracking-wider uppercase shadow-md pointer-events-none">
                                  + Schedule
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

      {/* Scheduling Lecture Modal Form */}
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
                <Calendar className="text-indigo-600" size={20} />
                <span>Schedule New Lecture</span>
              </h3>
              <p className="text-xs text-slate-400 font-medium">Assign a course to an instructor and define schedule constraints.</p>
            </div>

            {/* Schedule Form */}
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Course Select */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Course</label>
                  <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                    <BookOpen size={14} className="text-slate-400 mr-2 shrink-0" />
                    <select
                      value={formData.course}
                      onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                      required
                      className="w-full text-xs font-semibold text-slate-600 bg-transparent focus:outline-none cursor-pointer"
                    >
                      <option value="">Select Course</option>
                      {courses.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Instructor Select */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Instructor</label>
                  <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                    <User size={14} className="text-slate-400 mr-2 shrink-0" />
                    <select
                      value={formData.instructor}
                      onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                      required
                      className="w-full text-xs font-semibold text-slate-600 bg-transparent focus:outline-none cursor-pointer"
                    >
                      <option value="">Select Instructor</option>
                      {instructors.map((i) => (
                        <option key={i._id} value={i._id}>{i.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Lecture Title */}
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lecture Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Client presentation prep"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                  />
                </div>

                {/* Batch Name */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Batch Name</label>
                  <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                    <GraduationCap size={14} className="text-slate-400 mr-2 shrink-0" />
                    <input
                      type="text"
                      placeholder="e.g. Batch A"
                      value={formData.batch}
                      onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                      required
                      className="w-full text-xs font-semibold text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Lecture Time */}
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Time</label>
                  <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                    <Clock size={14} className="text-slate-400 mr-2 shrink-0" />
                    <input
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      required
                      className="w-full text-xs font-semibold text-slate-600 bg-transparent focus:outline-none cursor-pointer"
                    />
                  </div>
                </div>

                {/* Lecture Date */}
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all cursor-pointer"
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
