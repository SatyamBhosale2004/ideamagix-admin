import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../utils/api";
import toast from "react-hot-toast";
import { LogIn, Mail, Key, ShieldCheck } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await API.post("/auth/admin/login", { email, password });
      login(res.data.user, res.data.token);
      toast.success("Login successful!");
      navigate("/lectures"); // Navigate straight to Calendar dashboard
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 select-none font-sans">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 p-8 flex flex-col gap-6 relative">
          
          {/* Top Logo / Welcome */}
          <div className="flex flex-col items-center text-center gap-1.5 pb-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white font-extrabold shadow-md mb-2">
              IM
            </div>
            <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">IdeaMagix</h1>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Admin Panel Portal</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {/* Email input field */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-3 py-3 focus-within:border-indigo-500 focus-within:bg-white transition-all">
                <Mail size={14} className="text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ideamagix.com"
                  required
                  className="w-full text-xs font-semibold text-slate-700 bg-transparent placeholder-slate-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Password input field */}
            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Security Password</label>
              <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-3 py-3 focus-within:border-indigo-500 focus-within:bg-white transition-all">
                <Key size={14} className="text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full text-xs font-semibold text-slate-700 bg-transparent placeholder-slate-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-950 hover:bg-slate-800 text-white py-3 rounded-2xl text-xs font-bold transition-all shadow-md shadow-slate-950/10 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              <LogIn size={14} />
              <span>{loading ? "Authenticating..." : "Login"}</span>
            </button>
          </form>

          {/* Banner bottom */}
          <div className="flex items-center gap-2 bg-indigo-50/50 border border-indigo-100 rounded-2xl p-3 text-[10px] font-semibold text-indigo-700 mt-1">
            <ShieldCheck size={16} className="shrink-0" />
            <span>Secure administrative login session with automatic token expiry.</span>
          </div>
        </div>

        {/* Outer credit */}
        <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
          Assignment module for IdeaMagix
        </p>
      </div>
    </div>
  );
};

export default Login;
