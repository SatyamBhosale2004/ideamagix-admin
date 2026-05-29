import { useState, useEffect } from "react";
import API from "../utils/api";
import { Users, BookOpen, CalendarDays, TrendingUp, ArrowUpRight, GraduationCap } from "lucide-react";
import toast from "react-hot-toast";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await API.get("/dashboard/stats");
      setStats(res.data);
    } catch (error) {
      toast.error("Failed to load statistics");
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Instructors",
      value: stats?.totalInstructors || 0,
      icon: <Users size={18} />,
      color: "bg-indigo-50 text-indigo-600 border-indigo-100",
      trend: "+4.2% from last week",
    },
    {
      title: "Total Courses",
      value: stats?.totalCourses || 0,
      icon: <BookOpen size={18} />,
      color: "bg-sky-50 text-sky-600 border-sky-100",
      trend: "+1 new this month",
    },
    {
      title: "Total Lectures",
      value: stats?.totalLectures || 0,
      icon: <CalendarDays size={18} />,
      color: "bg-purple-50 text-purple-600 border-purple-100",
      trend: "+12 scheduled for tomorrow",
    },
    {
      title: "Upcoming Lectures",
      value: stats?.upcomingLectures || 0,
      icon: <TrendingUp size={18} />,
      color: "bg-emerald-50 text-emerald-600 border-emerald-100",
      trend: "All slots conflict-free",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-slate-400 text-sm font-semibold animate-pulse">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 select-none">
      {/* Header section */}
      <div className="flex flex-col gap-1 border-b border-slate-100 pb-5">
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Overview Dashboard</h1>
        <p className="text-xs text-slate-500 font-medium">Real-time indicators and operational summary of your scheduling module.</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col gap-4 shadow-sm hover:shadow-md transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className={`p-2 rounded-xl border ${card.color}`}>
                {card.icon}
              </div>
              <ArrowUpRight size={16} className="text-slate-300 group-hover:text-slate-600 transition-colors" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-3xl font-extrabold text-slate-800 tracking-tight">{card.value}</span>
              <span className="text-xs font-bold text-slate-500 mt-1">{card.title}</span>
            </div>
            <div className="text-[10px] text-slate-400 font-bold border-t border-slate-100 pt-2.5">
              {card.trend}
            </div>
          </div>
        ))}
      </div>

      {/* Info Card Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Call to action card */}
        <div className="bg-slate-900 rounded-3xl p-6 text-white flex flex-col justify-between gap-6 shadow-lg shadow-slate-950/10 min-h-[200px]">
          <div className="flex flex-col gap-2">
            <h3 className="font-bold text-lg leading-tight">Need to Schedule?</h3>
            <p className="text-slate-400 text-xs leading-normal">
              Quickly create lecture schedules, verify instructor availability calendar days, and allocate batches.
            </p>
          </div>
          <button
            onClick={() => window.location.pathname = "/lectures"}
            className="self-start px-4 py-2 bg-white hover:bg-slate-100 text-slate-900 rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            Go to Calendar
          </button>
        </div>

        {/* Quick Tips */}
        <div className="bg-indigo-50/50 border border-indigo-100 rounded-3xl p-6 flex flex-col gap-4 lg:col-span-2">
          <h3 className="font-bold text-slate-800 text-sm">Scheduling Best Practices</h3>
          <ul className="text-xs text-slate-600 space-y-3 font-medium">
            <li className="flex gap-2">
              <span className="text-indigo-500 font-extrabold">•</span>
              <span><strong>Clash Prevention:</strong> Instructors cannot be assigned to multiple lectures on the same calendar day.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-indigo-500 font-extrabold">•</span>
              <span><strong>Courses:</strong> Ensure course levels and descriptions are defined before scheduling lectures.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-indigo-500 font-extrabold">•</span>
              <span><strong>Batches:</strong> Track and manage batch scheduling clearly by creating unique identifiers (e.g. Batch A).</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
