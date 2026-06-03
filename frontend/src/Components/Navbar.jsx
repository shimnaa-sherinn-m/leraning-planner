import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Moon, Sun, Bell, Menu, X } from "lucide-react";
import API from "../api";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") === "dark" ||
      (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches)
  );

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  useEffect(() => {
    if (token) {
      API.get("/courses/getcourses", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => {
          const now = new Date();
          const next7Days = new Date();
          next7Days.setDate(now.getDate() + 7);

          const reminders = res.data.filter((c) => {
            if (c.progress === 100 || !c.dueDate) return false;
            const due = new Date(c.dueDate);
            return due <= next7Days;
          });
          setNotifications(reminders);
        })
        .catch((err) => console.log(err));
    }
  }, [token, location.pathname]); // refetch on navigation

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const linkClass = (path) =>
    `text-sm font-semibold transition px-5 py-2.5 rounded-full ${
      location.pathname === path
        ? "text-violet-700 bg-violet-100/50 shadow-sm dark:bg-violet-900/30 dark:text-violet-300"
        : "text-slate-600 hover:text-violet-600 hover:bg-slate-100/50 dark:text-slate-300 dark:hover:text-violet-400 dark:hover:bg-slate-800/50"
    }`;

  return (
    <nav className="w-full bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl border-b border-white/80 dark:border-slate-800 sticky top-0 z-50 shadow-[0_4px_30px_rgb(0,0,0,0.02)]">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* LOGO */}
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-md shadow-violet-500/20">
            <span className="text-white font-bold text-lg leading-none">C</span>
          </div>
          CourseTracker
        </h1>

       
        <div className="hidden md:flex items-center gap-2 relative">
          {token && (
            <Link to="/dashboard" className={linkClass("/dashboard")}>
              Dashboard
            </Link>
          )}

          {token && (
            <Link to="/calendar" className={linkClass("/calendar")}>
              Calendar
            </Link>
          )}

          {token && (
            <Link to="/add-course" className={linkClass("/add-course")}>
              Add Course
            </Link>
          )}

          {token && (
            <Link to="/profile" className={linkClass("/profile")}>
              Profile
            </Link>
          )}

         
          <div className="flex items-center gap-3 ml-4 border-l border-slate-200 dark:border-slate-700 pl-4">
            {token && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2.5 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition relative"
                >
                  <Bell size={20} />
                  {notifications.length > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-950"></span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden z-50">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                      <h3 className="font-bold text-slate-800 dark:text-white">Notifications</h3>
                    </div>
                    <div className="max-h-[300px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-sm text-slate-500 dark:text-slate-400 text-center">No new notifications</p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n._id} className="p-4 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                            <p className="text-sm font-semibold text-slate-800 dark:text-white line-clamp-1">{n.title}</p>
                            <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 font-medium">Due: {new Date(n.dueDate).toLocaleDateString()}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2.5 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {!token ? (
              <div className="flex gap-3 ml-2">
                <Link to="/login" className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-400 transition px-5 py-2.5 rounded-full hover:bg-slate-100/50 dark:hover:bg-slate-800/50">
                  Log in
                </Link>
                <Link to="/register" className="text-sm font-semibold text-white bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:opacity-90 transition px-6 py-2.5 rounded-full shadow-md hover:shadow-lg hover:-translate-y-0.5">
                  Sign up
                </Link>
              </div>
            ) : (
              <button
                onClick={logout}
                className="ml-2 text-sm font-semibold text-slate-500 dark:text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition px-5 py-2.5 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                Log out
              </button>
            )}
          </div>
        </div>

        
        <div className="flex items-center gap-2 md:hidden">
          {token && (
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition relative"
              >
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-950"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 overflow-hidden z-50">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="font-bold text-slate-800 dark:text-white">Notifications</h3>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-sm text-slate-500 dark:text-slate-400 text-center">No new notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n._id} className="p-4 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                          <p className="text-sm font-semibold text-slate-800 dark:text-white line-clamp-1">{n.title}</p>
                          <p className="text-xs text-amber-600 dark:text-amber-400 mt-1 font-medium">Due: {new Date(n.dueDate).toLocaleDateString()}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

     
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl px-6 py-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300 shadow-xl relative z-40">
          <div className="flex flex-col gap-2">
            {token ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-base font-semibold px-4 py-3 rounded-2xl transition ${
                    location.pathname === "/dashboard"
                      ? "text-violet-700 bg-violet-50 dark:bg-violet-900/30 dark:text-violet-300"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/calendar"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-base font-semibold px-4 py-3 rounded-2xl transition ${
                    location.pathname === "/calendar"
                      ? "text-violet-700 bg-violet-50 dark:bg-violet-900/30 dark:text-violet-300"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                  }`}
                >
                  Calendar
                </Link>
                <Link
                  to="/add-course"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-base font-semibold px-4 py-3 rounded-2xl transition ${
                    location.pathname === "/add-course"
                      ? "text-violet-700 bg-violet-50 dark:bg-violet-900/30 dark:text-violet-300"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                  }`}
                >
                  Add Course
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-base font-semibold px-4 py-3 rounded-2xl transition ${
                    location.pathname === "/profile"
                      ? "text-violet-700 bg-violet-50 dark:bg-violet-900/30 dark:text-violet-300"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                  }`}
                >
                  Profile
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left text-base font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 px-4 py-3 rounded-2xl transition"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center font-bold text-slate-600 dark:text-slate-300 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center font-bold text-white bg-gradient-to-r from-violet-500 to-fuchsia-500 px-4 py-3 rounded-2xl shadow"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;