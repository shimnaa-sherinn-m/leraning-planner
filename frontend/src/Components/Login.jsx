


import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api";
import toast from "react-hot-toast";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const decodeJWT = (token) => {
    try {
      const base64Url = token.split(".")[1];
      let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const pad = base64.length % 4;
      if (pad === 2) base64 += "==";
      else if (pad === 3) base64 += "=";
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/auth/login", { email, password });

      const token = res.data.token;
      localStorage.setItem("token", token);

      toast.success("Welcome back 👋");

      const decoded = decodeJWT(token);
      if (!decoded) throw new Error("Invalid token format");

      setTimeout(() => {
        if (decoded.role === "admin") navigate("/admin");
        else navigate("/dashboard");
      }, 500);

    } catch (err) {
      toast.error(err.response?.data || "Login failed ❌");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-slate-800 font-sans relative overflow-hidden selection:bg-violet-200">
      
      
      <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-teal-400/20 blur-[100px] rounded-full mix-blend-multiply pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-violet-400/20 blur-[100px] rounded-full mix-blend-multiply pointer-events-none"></div>
      <div className="absolute top-[20%] left-[40%] w-[30rem] h-[30rem] bg-peach-400/20 blur-[120px] rounded-full mix-blend-multiply pointer-events-none"></div>

      <div className="w-[28rem] bg-white/70 backdrop-blur-2xl border border-white p-10 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative z-10">
        
        <div className="flex justify-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-violet-500/30">
            C
          </div>
        </div>

        <h1 className="text-2xl font-bold text-center mb-2 tracking-tight text-slate-800">
          Welcome back
        </h1>

        <p className="text-center text-slate-500 mb-8 text-sm">
          Enter your details to sign in
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5 ml-1">Email address</label>
            <input
              type="email"
              placeholder="name@company.com"
              className="w-full p-3.5 rounded-2xl bg-white/50 backdrop-blur-md border border-white/80 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 transition shadow-sm text-slate-800 placeholder:text-slate-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1.5 ml-1">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full p-3.5 rounded-2xl bg-white/50 backdrop-blur-md border border-white/80 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 transition shadow-sm text-slate-800 placeholder:text-slate-400"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 mt-4 bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:opacity-90 text-white rounded-full font-semibold transition duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5"
          >
            Sign in
          </button>
        </form>

        <p className="text-center text-slate-500 text-sm mt-8">
          Don’t have an account?{" "}
          <Link to="/register" className="text-violet-600 font-semibold hover:text-violet-700 transition">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;