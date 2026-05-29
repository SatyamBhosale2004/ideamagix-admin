import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import { Bell, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Layout = () => {
  const location = useLocation();
  const { user } = useAuth();

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === "/") return "Dashboard";
    if (path === "/instructors") return "Instructors";
    if (path === "/courses") return "Courses";
    if (path === "/lectures") return "Calendar";
    return "Dashboard";
  };

  const getBreadcrumb = () => {
    const path = location.pathname;
    if (path === "/") return "Home / Dashboard";
    if (path === "/instructors") return "Home / Instructors";
    if (path === "/courses") return "Home / Courses";
    if (path === "/lectures") return "Home / Calendar";
    return "Home";
  };

  return (
    <div className="flex min-h-screen bg-slate-100/80">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[11px] font-medium text-slate-400">{getBreadcrumb()}</span>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">{getPageTitle()}</h1>
            </div>

            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 rounded-xl border border-transparent hover:border-slate-200 focus-within:border-indigo-300 focus-within:bg-white focus-within:shadow-sm transition-all">
                <Search size={15} className="text-slate-400" />
                <input
                  type="text"
                  placeholder="Search anything..."
                  className="text-[13px] font-medium text-slate-600 bg-transparent placeholder-slate-400 focus:outline-none w-48"
                />
              </div>

              {/* Notifications */}
              <button className="relative p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-500 transition-colors">
                <Bell size={17} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
              </button>

              {/* Avatar */}
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md ml-1">
                {user?.name?.charAt(0).toUpperCase() || "A"}
              </div>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto animate-slide-up">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
