import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import { ChevronLeft, ChevronRight, Star, Share2, MoreHorizontal, Plus } from "lucide-react";

const Layout = () => {
  const location = useLocation();

  // Dynamic breadcrumb generation
  const getBreadcrumbs = () => {
    const path = location.pathname;
    if (path === "/") return "Dashboard / Overview";
    if (path === "/instructors") return "Dashboard / Instructors";
    if (path === "/courses") return "Dashboard / Courses";
    if (path === "/lectures") return "Dashboard / Calendar";
    return "Dashboard";
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Redesigned Sidebar */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 bg-white m-3 rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Mock browser tab control bar */}
        <header className="flex items-center justify-between border-b border-slate-100 px-6 py-3 bg-white text-slate-400 select-none">
          <div className="flex items-center gap-6">
            {/* Back / Forward Controls */}
            <div className="flex items-center gap-1">
              <button className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                <ChevronLeft size={16} />
              </button>
              <button className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Breadcrumb Path */}
            <div className="text-xs font-semibold text-slate-500">
              {getBreadcrumbs()}
            </div>
          </div>

          {/* Browser utility actions */}
          <div className="flex items-center gap-4 text-xs font-semibold">
            <button className="flex items-center gap-1.5 px-3 py-1 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
              <Plus size={14} />
              <span>New Tab</span>
            </button>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              <button className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                <Star size={14} />
              </button>
              <button className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                <Share2 size={14} />
              </button>
              <button className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                <MoreHorizontal size={14} />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-white p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
