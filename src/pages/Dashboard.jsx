import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";
import { Users, BookOpen, CalendarDays, TrendingUp, ArrowUpRight, Calendar, Clock, Zap } from "lucide-react";
import toast from "react-hot-toast";

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchStats = async () => {
    try {
      const res = await API.get("/dashboard/stats");
      setStats(res.data);
    } catch {
      toast.error("Failed to load statistics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Instructors",
      value: stats?.totalInstructors || 0,
      icon: Users,
      gradient: "from-blue-500 to-cyan-400",
      bgGlow: "bg-blue-500/10",
      change: "+2 this month",
      changeColor: "text-emerald-600",
      path: "/instructors",
    },
    {
      title: "Total Courses",
      value: stats?.totalCourses || 0,
      icon: BookOpen,
      gradient: "from-violet-500 to-purple-400",
      bgGlow: "bg-violet-500/10",
      change: "+1 new course",
      changeColor: "text-emerald-600",
      path: "/courses",
    },
    {
      title: "Total Lectures",
      value: stats?.totalLectures || 0,
      icon: CalendarDays,
      gradient: "from-amber-500 to-orange-400",
      bgGlow: "bg-amber-500/10",
      change: "12 scheduled",
      changeColor: "text-amber-600",
      path: "/lectures",
    },
    {
      title: "Upcoming",
      value: stats?.upcomingLectures || 0,
      icon: TrendingUp,
      gradient: "from-emerald-500 to-teal-400",
      bgGlow: "bg-emerald-500/10",
      change: "No conflicts",
      changeColor: "text-emerald-600",
      path: "/lectures",
    },
  ];

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-8 w-48 rounded-lg animate-shimmer"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 rounded-2xl animate-shimmer"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, i) => (
          <div
            key={i}
            onClick={() => navigate(card.path)}
            className="bg-white rounded-2xl border border-slate-200/60 p-5 flex flex-col gap-4 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300 group cursor-pointer relative overflow-hidden"
          >
            {/* Background glow */}
            <div className={`absolute -top-8 -right-8 w-24 h-24 ${card.bgGlow} rounded-full blur-2xl opacity-60 group-hover:opacity-100 transition-opacity`}></div>

            <div className="flex items-center justify-between relative">
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-lg`}>
                <card.icon size={18} />
              </div>
              <ArrowUpRight size={16} className="text-slate-300 group-hover:text-slate-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all" />
            </div>

            <div className="flex flex-col gap-1 relative">
              <span className="text-3xl font-extrabold text-slate-900 tracking-tight tabular-nums">{card.value}</span>
              <span className="text-xs font-medium text-slate-500">{card.title}</span>
            </div>

            <div className="flex items-center gap-1.5 pt-3 border-t border-slate-100">
              <span className={`text-[11px] font-semibold ${card.changeColor}`}>{card.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Action Cards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Quick Action - Schedule */}
        <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white flex flex-col justify-between gap-5 shadow-xl shadow-indigo-500/15 min-h-[200px] relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full blur-xl"></div>

          <div className="flex flex-col gap-2 relative">
            <div className="flex items-center gap-2 mb-1">
              <Zap size={16} className="text-amber-300" />
              <span className="text-[11px] font-semibold text-indigo-200 uppercase tracking-wider">Quick Action</span>
            </div>
            <h3 className="font-bold text-xl leading-tight">Schedule a Lecture</h3>
            <p className="text-indigo-200 text-[13px] leading-relaxed">
              Assign courses, pick time slots, and manage your academic calendar.
            </p>
          </div>
          <button
            onClick={() => navigate("/lectures")}
            className="self-start px-5 py-2.5 bg-white hover:bg-indigo-50 text-indigo-700 rounded-xl text-[13px] font-semibold transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center gap-2"
          >
            <Calendar size={15} />
            <span>Open Calendar</span>
          </button>
        </div>

        {/* Tips Section */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/60 p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-[15px]">Getting Started</h3>
              <p className="text-xs text-slate-400 font-medium mt-0.5">Best practices for scheduling</p>
            </div>
            <Clock size={18} className="text-slate-300" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                step: "01",
                title: "Add Instructors",
                desc: "Onboard your teaching staff with login credentials.",
                color: "bg-blue-50 text-blue-600 border-blue-100",
              },
              {
                step: "02",
                title: "Create Courses",
                desc: "Define curriculum items with levels and descriptions.",
                color: "bg-violet-50 text-violet-600 border-violet-100",
              },
              {
                step: "03",
                title: "Schedule Lectures",
                desc: "Auto conflict detection prevents double-booking.",
                color: "bg-emerald-50 text-emerald-600 border-emerald-100",
              },
            ].map((item) => (
              <div key={item.step} className="flex flex-col gap-2 p-4 bg-slate-50/80 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                <span className={`w-8 h-8 rounded-lg ${item.color} border flex items-center justify-center text-xs font-bold`}>
                  {item.step}
                </span>
                <h4 className="font-semibold text-slate-800 text-[13px]">{item.title}</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
