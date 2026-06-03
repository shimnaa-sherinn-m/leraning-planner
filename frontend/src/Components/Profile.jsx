import { useEffect, useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";
import { User, Book, Clock, Trophy, LogOut, Award } from "lucide-react";

function Profile() {
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userRes = await API.get("/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const courseRes = await API.get("/courses/getcourses", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const taskRes = await API.get("/tasks/user/all", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setUser(userRes.data);
        setCourses(courseRes.data);
        setTasks(taskRes.data);
      } catch (error) {
        console.error("Error fetching profile", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex justify-center items-center">
        <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

 //avtr
  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    user.name || "User"
  )}&background=8b5cf6&color=fff&size=150`;

  
  const totalCourses = courses.length;
  const completedCourses = courses.filter((c) => c.progress === 100).length;
  const inProgressCourses = courses.filter((c) => c.progress < 100).length;

  // gamification 
  const totalMinutesFocused = tasks.reduce((acc, task) => acc + (task.timeSpent || 0), 0);
  const hoursFocused = Math.floor(totalMinutesFocused / 60);
  const minutesFocused = totalMinutesFocused % 60;
  
  // Leveling System: 1 Level per 60 minutes
  const currentLevel = Math.floor(totalMinutesFocused / 60) + 1;
  const xpInCurrentLevel = totalMinutesFocused % 60;
  const xpNeededForNextLevel = 60;
  const progressPercentage = Math.round((xpInCurrentLevel / xpNeededForNextLevel) * 100);

  
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">

        
        <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-[2rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden">
         
          <div className="absolute top-0 right-0 w-64 h-64 bg-violet-300/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-fuchsia-300/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3"></div>

          <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
            <div className="relative">
              <img
                src={avatarUrl}
                alt="avatar"
                className="w-32 h-32 rounded-full border-4 border-white shadow-lg"
              />
              <div className="absolute -bottom-3 -right-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white w-12 h-12 rounded-full flex items-center justify-center font-black text-lg border-4 border-white shadow-sm">
                {currentLevel}
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2">
                <h1 className="text-3xl font-black text-slate-800">{user.name}</h1>
                <span className="px-3 py-1 bg-violet-100 text-violet-700 text-xs font-bold rounded-full uppercase tracking-wider w-fit mx-auto md:mx-0">
                  {user.role || "Student"}
                </span>
              </div>
              <p className="text-slate-500 font-medium mb-4 flex items-center justify-center md:justify-start gap-2">
                <User size={16} />
                {user.email}
              </p>

             
              <div className="max-w-md">
                <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                  <span>Level {currentLevel}</span>
                  <span>{xpInCurrentLevel} / {xpNeededForNextLevel} XP</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div 
                    className="bg-gradient-to-r from-violet-500 to-fuchsia-500 h-2.5 rounded-full transition-all duration-1000" 
                    style={{ width: `${progressPercentage}%` }}
                  ></div>
                </div>
                <p className="text-xs text-slate-400 mt-2">Earn 1 XP per minute of focus time!</p>
              </div>
            </div>

            <div className="flex flex-col gap-3 w-full md:w-auto">
              <button
                onClick={() => navigate("/dashboard")}
                className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold transition flex items-center justify-center gap-2"
              >
                 Dashboard
              </button>
              <button
                onClick={handleLogout}
                className="px-6 py-2.5 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 font-semibold transition flex items-center justify-center gap-2"
              >
                <LogOut size={18} /> Logout
              </button>
            </div>
          </div>
        </div>

        
        <div className="grid md:grid-cols-2 gap-6">
          
          
          <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Trophy className="text-amber-500" size={20} /> Focus Overview
            </h2>
            
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-lg shrink-0">
                <Clock size={36} />
              </div>
              <div>
                <p className="text-3xl font-black text-slate-800 tracking-tight">
                  {hoursFocused}<span className="text-lg text-slate-500 font-medium">h</span> {minutesFocused}<span className="text-lg text-slate-500 font-medium">m</span>
                </p>
                <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mt-1">Total Focus Time</p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4">
               <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-2xl font-black text-slate-700">{tasks.filter(t => t.status === "completed").length}</p>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tasks Completed</p>
               </div>
               <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                  <p className="text-2xl font-black text-amber-600">{tasks.length}</p>
                  <p className="text-xs font-semibold text-amber-600/70 uppercase tracking-wider">Total Tasks</p>
               </div>
            </div>
          </div>

         
          <div className="bg-white/70 backdrop-blur-xl border border-white/80 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Book className="text-violet-500" size={20} /> Course Overview
            </h2>

            <div className="grid grid-cols-2 gap-4 h-full pb-8">
              <div className="p-5 rounded-2xl bg-violet-50 border border-violet-100 flex flex-col justify-center">
                <p className="text-3xl font-black text-violet-700">{totalCourses}</p>
                <p className="text-sm font-semibold text-violet-500 uppercase tracking-wider mt-1">Total Courses</p>
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex-1 p-4 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-between">
                   <div>
                      <p className="text-2xl font-black text-emerald-700">{completedCourses}</p>
                      <p className="text-xs font-semibold text-emerald-600/70 uppercase tracking-wider">Completed</p>
                   </div>
                   <Award className="text-emerald-500 opacity-50" size={32} />
                </div>
                <div className="flex-1 p-4 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-between">
                   <div>
                      <p className="text-2xl font-black text-blue-700">{inProgressCourses}</p>
                      <p className="text-xs font-semibold text-blue-600/70 uppercase tracking-wider">In Progress</p>
                   </div>
                   <Book className="text-blue-500 opacity-50" size={32} />
                </div>
              </div>
            </div>

          </div>

        </div>

        
        <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
            🔥 Daily Focus Heatmap
          </h2>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 30 }).map((_, i) => {
              const d = new Date();
              d.setDate(d.getDate() - (29 - i));
              const dateString = d.toDateString();
              
              
              const daySessions = user.focusSessions?.filter(s => new Date(s.date).toDateString() === dateString) || [];
              const dayDuration = daySessions.reduce((acc, s) => acc + s.duration, 0);
              
              let color = "bg-slate-100 dark:bg-slate-800"; // 0 mins
              if (dayDuration > 0 && dayDuration <= 25) color = "bg-emerald-200 dark:bg-emerald-900/50";
              else if (dayDuration > 25 && dayDuration <= 60) color = "bg-emerald-400 dark:bg-emerald-700/80";
              else if (dayDuration > 60) color = "bg-emerald-500 dark:bg-emerald-500";

              return (
                <div 
                  key={i} 
                  title={`${dateString}: ${dayDuration} mins`}
                  className={`w-6 h-6 rounded-md ${color} transition hover:scale-110 cursor-help`}
                ></div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
             <span>Less</span>
             <div className="w-4 h-4 rounded-sm bg-slate-100 dark:bg-slate-800"></div>
             <div className="w-4 h-4 rounded-sm bg-emerald-200 dark:bg-emerald-900/50"></div>
             <div className="w-4 h-4 rounded-sm bg-emerald-400 dark:bg-emerald-700/80"></div>
             <div className="w-4 h-4 rounded-sm bg-emerald-500 dark:bg-emerald-500"></div>
             <span>More</span>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Profile;