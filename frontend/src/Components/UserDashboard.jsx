import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Search, Trophy, Clock, Target, BookOpen } from "lucide-react";
import API from "../api";


const DashboardTimer = ({ courses, onFocusLogged, token }) => {
  const [mode, setMode] = useState("work"); // 'work' (25m), 'short' (5m), 'long' (15m)
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);

  const getModeTime = (m) => {
    if (m === "work") return 25 * 60;
    if (m === "short") return 5 * 60;
    return 15 * 60;
  };

  useEffect(() => {
    setTimeLeft(getModeTime(mode));
    setIsActive(false);
  }, [mode]);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      playBeep();
      setIsActive(false);
      
      const loggedMins = Math.floor(getModeTime(mode) / 60);
      handleLogTime(loggedMins);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.log("Audio beep failed", e);
    }
  };

  const handleLogTime = async (minutes) => {
    if (minutes <= 0) return;
    try {
      await API.post(
        "/auth/me/focus",
        { duration: minutes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onFocusLogged();
      alert(`Success! Logged ${minutes} minutes of focus session.`);
      setTimeLeft(getModeTime(mode));
    } catch (err) {
      console.error(err);
      alert("Failed to log focus time");
    }
  };

  const logSessionPartially = () => {
    const elapsedSeconds = getModeTime(mode) - timeLeft;
    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    if (elapsedMinutes < 1) {
      alert("Must focus for at least 1 minute to log time!");
      return;
    }
    handleLogTime(elapsedMinutes);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const progressPercent = ((getModeTime(mode) - timeLeft) / getModeTime(mode)) * 100;

  return (
    <div className="flex flex-col gap-4 mt-2">
      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
        {["work", "short", "long"].map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all capitalize ${
              mode === m
                ? "bg-white dark:bg-slate-700 text-violet-700 dark:text-violet-300 shadow-sm"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            {m === "work" ? "Focus" : m === "short" ? "Break" : "Long Break"}
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center justify-center py-4 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800 rounded-2xl relative">
        <span className="text-4xl font-black font-mono text-slate-800 dark:text-white tracking-tight">
          {formatTime(timeLeft)}
        </span>
        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
          {isActive ? "⚡ Focusing" : "⏸️ Paused"}
        </span>

        <div className="w-4/5 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-4">
          <div
            className="bg-violet-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setIsActive(!isActive)}
          className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-sm flex items-center justify-center gap-1.5 text-white ${
            isActive
              ? "bg-amber-500 hover:bg-amber-600 hover:shadow"
              : "bg-violet-500 hover:bg-violet-600 hover:shadow"
          }`}
        >
          {isActive ? "Pause" : "Start Focus"}
        </button>
        <button
          onClick={() => {
            setIsActive(false);
            setTimeLeft(getModeTime(mode));
          }}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-300 text-sm font-semibold transition"
        >
          Reset
        </button>
      </div>

      {isActive || timeLeft < getModeTime(mode) ? (
        <button
          onClick={logSessionPartially}
          className="text-xs text-violet-600 dark:text-violet-400 hover:text-violet-700 font-bold underline transition text-center mt-1"
        >
          Log elapsed time ({Math.floor((getModeTime(mode) - timeLeft) / 60)}m)
        </button>
      ) : null}
    </div>
  );
};

function UserDashboard() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const token = localStorage.getItem("token");

  
  const fetchData = async () => {
    try {
      const courseRes = await API.get("/courses/getcourses", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses(courseRes.data);

      const taskRes = await API.get("/tasks/user/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(taskRes.data);

      const userRes = await API.get("/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(userRes.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  
  const handleDelete = async (id) => {
    try {
      await API.delete(`/courses/delete/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      alert("Delete failed");
    }
  };

  
  const now = new Date();
  const next7Days = new Date();
  next7Days.setDate(now.getDate() + 7);

  const reminders = courses.filter(c => {
    if (c.progress === 100 || !c.dueDate) return false;
    const due = new Date(c.dueDate);
    return due <= next7Days;
  }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  const filteredCourses = courses.filter(c => {
    const matchesFilter = 
      filter === "all" ? true :
      filter === "in_progress" ? c.progress < 100 :
      c.progress === 100;
      
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (c.description && c.description.toLowerCase().includes(searchTerm.toLowerCase()));
                          
    return matchesFilter && matchesSearch;
  });

  const getUrgency = (dueDate) => {
    if (!dueDate) return null;
    const due = new Date(dueDate);
    if (due < now) return { label: "Overdue", color: "text-red-600 bg-red-100 border-red-200 dark:bg-red-900/30 dark:border-red-800 dark:text-red-400" };
    if (due <= next7Days) return { label: "Due Soon", color: "text-amber-600 bg-amber-100 border-amber-200 dark:bg-amber-900/30 dark:border-amber-800 dark:text-amber-400" };
    return { label: "Upcoming", color: "text-slate-500 bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300" };
  };

  const getProgressStatus = (progress) => {
    if (progress <= 30) return { label: "Not started", color: "text-slate-600 bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300" };
    if (progress > 30 && progress < 70) return { label: "In progress", color: "text-blue-600 bg-blue-100 border-blue-200 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-400" };
    if (progress >= 70 && progress < 100) return { label: "Almost done", color: "text-violet-700 bg-violet-100 border-violet-200 dark:bg-violet-900/30 dark:border-violet-800 dark:text-violet-400" };
    return { label: "Completed", color: "text-emerald-700 bg-emerald-100 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-400" };
  };

  // Chart Data
  const chartData = courses.map(c => ({
    name: c.title.length > 15 ? c.title.substring(0, 15) + '...' : c.title,
    progress: c.progress,
    fullTitle: c.title
  }));

  // Gamification Stats
  const totalMinutesFocused = tasks.reduce((acc, task) => acc + (task.timeSpent || 0), 0);
  const hoursFocused = Math.floor(totalMinutesFocused / 60);
  const minutesFocused = totalMinutesFocused % 60;
  const currentLevel = Math.floor(totalMinutesFocused / 60) + 1;
  const tasksCompleted = tasks.filter(t => t.status === "completed").length;

  // Weekly Goal Calculation
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  
  const weeklyFocusMinutes = user?.focusSessions
    ?.filter(s => new Date(s.date) >= weekStart)
    .reduce((acc, s) => acc + s.duration, 0) || 0;
    
  const weeklyFocusHours = Math.floor(weeklyFocusMinutes / 60);
  const weeklyGoalHours = user?.weeklyGoal || 10;
  const weeklyProgress = Math.min(Math.round((weeklyFocusHours / weeklyGoalHours) * 100), 100);

  return (
    <div className="py-10 relative">

      
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-6 mb-8">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Learning Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Track your progress, deadlines, and courses.</p>
        </div>

        <button
          onClick={() => navigate("/add-course")}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:opacity-90 text-white transition font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 flex items-center gap-2"
        >
          <span className="text-xl leading-none">+</span> Add Course
        </button>
      </div>

      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex items-center gap-5">
           <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Trophy size={28} />
           </div>
           <div>
              <p className="text-2xl font-black text-slate-800 dark:text-white">Level {currentLevel}</p>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Current Rank</p>
           </div>
        </div>
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex items-center gap-5">
           <div className="w-14 h-14 rounded-2xl bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
              <Clock size={28} />
           </div>
           <div>
              <p className="text-2xl font-black text-slate-800 dark:text-white">{hoursFocused}h {minutesFocused}m</p>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Focus Time</p>
           </div>
        </div>
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex items-center gap-5">
           <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Target size={28} />
           </div>
           <div className="w-full">
              <div className="flex justify-between items-center mb-1">
                 <p className="text-2xl font-black text-slate-800 dark:text-white">{weeklyFocusHours}h <span className="text-base font-bold text-slate-400">/ {weeklyGoalHours}h</span></p>
              </div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Weekly Goal</p>
              <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                 <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${weeklyProgress}%` }}></div>
              </div>
           </div>
        </div>
      </div>

     
      {courses.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          {/* Progress Chart */}
          <div className="lg:col-span-2 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Progress Overview</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(139, 92, 246, 0.1)' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', backgroundColor: 'rgba(255, 255, 255, 0.9)', backdropFilter: 'blur(10px)' }}
                  />
                  <Bar dataKey="progress" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.progress === 100 ? '#10b981' : '#8b5cf6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

         
          <div className="lg:col-span-1 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/10 rounded-full blur-xl pointer-events-none"></div>
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <span>⏱️</span> Focus Zone
                </h2>
                <span className="text-[10px] font-bold uppercase bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 px-2 py-0.5 rounded-full">
                  Pomodoro
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Log focused study sessions to complete your goals.</p>
              <DashboardTimer courses={courses} onFocusLogged={fetchData} token={token} />
            </div>
          </div>
        </div>
      )}

    
      {reminders.length > 0 && (
        <div className="mb-10 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-amber-400 to-red-400"></div>
          <h2 className="text-lg font-bold text-amber-600 dark:text-amber-400 mb-4 flex items-center gap-2">
            <span className="text-2xl">⚠️</span> Action Required: Due Soon or Overdue
          </h2>
          <div className="flex flex-wrap gap-4">
            {reminders.map(r => {
              const urgency = getUrgency(r.dueDate);
              return (
                <div key={r._id} className="bg-white/50 dark:bg-slate-800/50 border border-white dark:border-slate-700 rounded-2xl p-5 min-w-[280px] flex-1 shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-slate-800 dark:text-white line-clamp-1 pr-4 text-lg">{r.title}</h3>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${urgency.color}`}>
                      {urgency.label}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm mt-4">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Progress: <span className="text-slate-800 dark:text-white font-bold">{r.progress}%</span></span>
                    <button onClick={() => navigate(`/edit-course/${r._id}`)} className="text-violet-600 dark:text-violet-400 hover:text-violet-700 font-bold bg-violet-50 dark:bg-violet-900/30 hover:bg-violet-100 dark:hover:bg-violet-900/50 px-3 py-1.5 rounded-full transition">Update</button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

     
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div className="flex gap-2 border-b border-slate-200/50 dark:border-slate-800/50 pb-2 w-full sm:w-auto">
          {["all", "in_progress", "completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-5 py-2.5 text-sm font-semibold rounded-full transition-all ${filter === tab ? "bg-white dark:bg-slate-800 text-violet-700 dark:text-violet-400 shadow-sm border border-white/80 dark:border-slate-700" : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/50"}`}
            >
              {tab === "all" ? "All Courses" : tab === "in_progress" ? "In Progress" : "Completed"}
            </button>
          ))}
        </div>
        
        <div className="relative w-full sm:w-64">
          <input 
            type="text" 
            placeholder="Search courses..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 dark:text-white transition shadow-sm"
          />
          <Search className="absolute left-3.5 top-2.5 text-slate-400" size={18} />
        </div>
      </div>

     
      {filteredCourses.length === 0 ? (
        <div className="text-center py-20 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl rounded-[2rem] border border-white/80 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <p className="text-slate-500 dark:text-slate-400 text-lg font-medium">No courses found. Start learning today! 🚀</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {filteredCourses.map((course) => {
            const urgency = getUrgency(course.dueDate);
            const progressStatus = getProgressStatus(course.progress);
            
            
            const colors = [
              "from-violet-600 to-indigo-600",
              "from-teal-500 to-emerald-600",
              "from-amber-500 to-orange-600",
              "from-fuchsia-500 to-pink-600",
              "from-blue-500 to-cyan-600",
              "from-rose-500 to-red-600"
            ];
            const getGradientClass = (str) => {
              let hash = 0;
              for (let i = 0; i < str.length; i++) {
                hash = str.charCodeAt(i) + ((hash << 5) - hash);
              }
              const index = Math.abs(hash) % colors.length;
              return colors[index];
            };
            const gradientClass = getGradientClass(course.title);

            return (
            <div
              key={course._id}
              className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 hover:shadow-[0_12px_40px_rgba(139,92,246,0.1)] hover:-translate-y-1 transition duration-300 flex flex-col group relative overflow-hidden"
            >
              {/* DYNAMIC PREMIUM COVER */}
              {course.thumbnail && !course.thumbnail.includes("via.placeholder.com") && !course.thumbnail.includes("placehold.co") ? (
                <div className="relative w-full h-36 rounded-2xl overflow-hidden mb-4 shadow-inner border border-slate-100 dark:border-slate-800">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              ) : (
                <div className={`w-full h-36 rounded-2xl mb-4 bg-gradient-to-tr ${gradientClass} flex flex-col justify-between p-4 text-white shadow-md relative overflow-hidden group-hover:shadow-lg transition-all duration-300`}>
                  <div className="absolute -top-10 -right-10 w-24 h-24 bg-white/10 rounded-full blur-md group-hover:scale-125 transition-transform duration-500"></div>
                  <div className="absolute -bottom-6 -left-6 w-20 h-20 bg-white/10 rounded-full blur-md"></div>
                  
                  <div className="flex justify-between items-start">
                    <BookOpen size={20} className="text-white/80" />
                    <span className="text-[9px] uppercase font-bold tracking-widest bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/10">
                      Active
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="font-extrabold text-base line-clamp-1 leading-snug tracking-tight">
                      {course.title}
                    </h3>
                    <p className="text-white/70 text-[9px] font-semibold uppercase tracking-wider mt-0.5">
                      Personalized Study Space
                    </p>
                  </div>
                </div>
              )}

              {/* TITLE  */}
              <div className="flex justify-between items-start gap-4 mb-2">
                <h2 className="text-xl font-bold text-slate-800 dark:text-white line-clamp-1">
                  {course.title}
                </h2>
                <span className={`shrink-0 text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full border ${progressStatus.color}`}>
                  {progressStatus.label}
                </span>
              </div>

              {/* URGENCY BADGE */}
              {urgency && course.progress < 100 && (
                 <div className="mb-2">
                    <span className={`inline-block text-[10px] uppercase tracking-wider font-bold px-2.5 py-1 rounded-full border ${urgency.color}`}>
                      {urgency.label}
                    </span>
                 </div>
              )}

              {/* DESCRIPTION */}
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-6 line-clamp-2 flex-grow">
                {course.description}
              </p>

              {/* DEADLINE INFO */}
              {course.dueDate && course.progress < 100 && (
                <div className="mb-4 text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 w-fit px-2.5 py-1 rounded-full border border-slate-100 dark:border-slate-700">
                  <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  Due: {new Date(course.dueDate).toLocaleDateString()}
                </div>
              )}

              {/* PROGRESS BAR */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</span>
                  <span className="text-sm font-bold text-violet-600 dark:text-violet-400">{course.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-200/50 dark:border-slate-700/50">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${course.progress === 100 ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' : 'bg-gradient-to-r from-violet-500 to-fuchsia-500'}`} 
                    style={{ width: `${course.progress}%` }}
                  ></div>
                </div>
              </div>

              {/* BUTTONS */}
              <div className="flex gap-3 pt-5 border-t border-slate-100/80 dark:border-slate-800">
                <button
                  onClick={() => navigate(`/edit-course/${course._id}`)}
                  className="flex-1 px-4 py-2.5 rounded-full bg-white/50 dark:bg-slate-800/50 border border-white dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-violet-600 dark:hover:text-violet-400 transition text-sm font-semibold shadow-sm hover:shadow"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(course._id)}
                  className="flex-1 px-4 py-2.5 rounded-full bg-white/50 dark:bg-slate-800/50 border border-white dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600 dark:hover:text-red-400 hover:border-red-100 dark:hover:border-red-800 transition text-sm font-semibold shadow-sm hover:shadow"
                >
                  Delete
                </button>
                 <button
    onClick={() => navigate(`/tasks/${course._id}`)}
    className="flex-1 px-4 py-2.5 rounded-full bg-violet-500 text-white text-sm font-semibold hover:opacity-90 shadow-md hover:-translate-y-0.5 transition"
  >
    Workspace
  </button>
              </div>

            </div>
          )})}

        </div>
      )}

    </div>
  );
}

export default UserDashboard;