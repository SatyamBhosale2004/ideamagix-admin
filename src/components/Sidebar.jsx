import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Search,
  Bell,
  Calendar,
  Settings,
  Users,
  BookOpen,
  Plus,
  ShieldCheck,
  X,
  LogOut,
  ChevronDown
} from "lucide-react";
import { useState } from "react";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showSecurityCard, setShowSecurityCard] = useState(true);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const mainNav = [
    { to: "/lectures", label: "Calendar", icon: <Calendar size={18} /> },
    { to: "/", label: "Dashboard", icon: <Settings size={18} /> },
  ];

  const pageNav = [
    { to: "/instructors", label: "Instructors", icon: <Users size={18} />, color: "bg-purple-100 text-purple-600" },
    { to: "/courses", label: "Courses", icon: <BookOpen size={18} />, color: "bg-blue-100 text-blue-600" },
  ];

  return (
    <aside className="w-64 bg-slate-50 border-r border-slate-200/80 min-h-screen flex flex-col justify-between py-6 px-4 shrink-0 font-sans select-none">
      <div className="flex flex-col gap-6">
        {/* Brand/User Card */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white font-bold shadow-sm">
              IM
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-800 text-sm leading-tight">IdeaMagix</span>
              <span className="text-xs text-slate-500 font-medium truncate max-w-[130px]" title={user?.email || "admin@ideamagix.com"}>
                {user?.email || "admin@ideamagix.com"}
              </span>
            </div>
          </div>
          <ChevronDown size={14} className="text-slate-400" />
        </div>

        {/* Search Input */}
        <div className="px-2">
          <div className="relative flex items-center bg-slate-200/50 rounded-xl border border-transparent focus-within:border-slate-200 focus-within:bg-white transition-all">
            <Search size={16} className="absolute left-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 text-xs font-medium text-slate-600 placeholder-slate-400 bg-transparent focus:outline-none"
            />
          </div>
        </div>

        {/* Main Menu Section */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-2 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
            <span>Main Menu</span>
            <ChevronDown size={10} />
          </div>
          <nav className="flex flex-col gap-0.5">
            {/* Search Item Mock */}
            <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-200/50 transition-all cursor-pointer">
              <Search size={18} />
              <span>Search</span>
            </div>

            {/* Notification Item Mock */}
            <div className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-200/50 transition-all cursor-pointer">
              <div className="flex items-center gap-3">
                <Bell size={18} />
                <span>Notification</span>
              </div>
              <span className="bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-full text-[9px] font-bold border border-indigo-100">
                99+
              </span>
            </div>

            {/* Active/Real Navigation Links */}
            {mainNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-slate-900 text-white shadow-sm shadow-slate-950/10 font-bold"
                      : "text-slate-600 hover:bg-slate-200/50"
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* My Pages Section */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between px-2 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
            <span>My Pages</span>
            <ChevronDown size={10} />
          </div>
          <nav className="flex flex-col gap-0.5">
            {pageNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? "bg-slate-900 text-white shadow-sm shadow-slate-950/10 font-bold"
                      : "text-slate-600 hover:bg-slate-200/50"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1 rounded-lg ${item.color}`}>
                    {item.icon}
                  </div>
                  <span>{item.label}</span>
                </div>
              </NavLink>
            ))}
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-200/50 transition-all cursor-pointer">
              <Plus size={18} />
              <span>Create New</span>
            </div>
          </nav>
        </div>
      </div>

      {/* Footer Area with Security Card and Logout */}
      <div className="flex flex-col gap-4 mt-auto">
        {/* Security Banner Card */}
        {showSecurityCard && (
          <div className="relative bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col gap-2.5 transition-all">
            <button
              onClick={() => setShowSecurityCard(false)}
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={14} />
            </button>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
              <ShieldCheck size={18} />
            </div>
            <div className="flex flex-col gap-0.5 pr-4">
              <h4 className="font-bold text-slate-800 text-[11px] leading-tight">
                Add an extra security to your account.
              </h4>
              <p className="text-[10px] text-slate-400 leading-normal font-medium mt-1">
                Add a secondary method of verification used during login.
              </p>
            </div>
            <button className="w-full bg-slate-950 hover:bg-slate-800 text-white py-2 rounded-xl text-[10px] font-bold transition-all shadow-sm shadow-slate-950/5">
              Enable 2-step verification
            </button>
            <button className="text-center text-slate-500 hover:text-slate-800 text-[10px] font-bold transition-all">
              Learn more
            </button>
          </div>
        )}

        {/* User logout section */}
        <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xs">
              {user?.name?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-700 leading-none">{user?.name || "Admin"}</span>
              <span className="text-[9px] text-slate-400 font-semibold leading-none mt-1">Administrator</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
