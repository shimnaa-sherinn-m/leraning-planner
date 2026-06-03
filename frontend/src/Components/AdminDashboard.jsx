import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { Search, Users, BookOpen, UserX, Shield, User as UserIcon } from "lucide-react";
import API from "../api";

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("courses"); // "courses" or "users"
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      if (activeTab === "courses") {
        const res = await API.get("/courses/getcourses", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCourses(res.data);
      } else {
        const res = await API.get("/auth/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsers(res.data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleDeleteCourse = async (id) => {
    try {
      await API.delete(`/courses/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      console.log(err);
      alert("Delete failed");
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await API.delete(`/auth/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      console.log(err);
      alert("Delete failed");
    }
  };

  const handleRoleChange = async (id, newRole) => {
    try {
      await API.put(`/auth/users/${id}/role`, { role: newRole }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((prev) => prev.map(u => u._id === id ? { ...u, role: newRole } : u));
    } catch (err) {
      console.log(err);
      alert("Role update failed");
    }
  };

  const totalCourses = courses.length;
  const completedCourses = courses.filter((c) => c.progress === 100).length;
  const activeCourses = courses.filter((c) => c.progress < 100).length;

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.description && c.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getProgressStatus = (progress) => {
    if (progress <= 30) return { label: "Not started", color: "text-slate-600 bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300" };
    if (progress > 30 && progress < 70) return { label: "In progress", color: "text-blue-600 bg-blue-100 border-blue-200 dark:bg-blue-900/30 dark:border-blue-800 dark:text-blue-400" };
    if (progress >= 70 && progress < 100) return { label: "Almost done", color: "text-violet-700 bg-violet-100 border-violet-200 dark:bg-violet-900/30 dark:border-violet-800 dark:text-violet-400" };
    return { label: "Completed", color: "text-emerald-700 bg-emerald-100 border-emerald-200 dark:bg-emerald-900/30 dark:border-emerald-800 dark:text-emerald-400" };
  };

  const chartData = [
    { name: 'Completed', value: completedCourses, color: '#10b981' },
    { name: 'Active', value: activeCourses, color: '#f59e0b' },
  ];

  return (
    <div className="py-4">
      {/* HEADER */}
      <div className="mb-10 mt-4 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
            Admin Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">
            Manage platform courses and system activity
          </p>
        </div>
        
        {/* TAB SWITCHER */}
        <div className="flex bg-white/50 dark:bg-slate-900/50 backdrop-blur-md p-1.5 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm">
          <button
            onClick={() => { setActiveTab("courses"); setSearchTerm(""); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition ${activeTab === "courses" ? "bg-white dark:bg-slate-800 text-violet-600 dark:text-violet-400 shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"}`}
          >
            <BookOpen size={16} /> Courses
          </button>
          <button
            onClick={() => { setActiveTab("users"); setSearchTerm(""); }}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold transition ${activeTab === "users" ? "bg-white dark:bg-slate-800 text-violet-600 dark:text-violet-400 shadow-sm" : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"}`}
          >
            <Users size={16} /> Users
          </button>
        </div>
      </div>

      {activeTab === "courses" ? (
        <>
          {/* COURSE STATS */}
          <div className="grid md:grid-cols-4 gap-6 mb-10">
            <div className="md:col-span-3 grid md:grid-cols-3 gap-6">
              <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 blur-[40px] group-hover:bg-violet-500/20 transition duration-500 rounded-full"></div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider relative z-10">Total Courses</p>
                <h2 className="text-5xl font-bold text-slate-900 dark:text-white mt-3 relative z-10">
                  {totalCourses}
                </h2>
              </div>
              <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[40px] group-hover:bg-amber-500/20 transition duration-500 rounded-full"></div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider relative z-10">Active Courses</p>
                <h2 className="text-5xl font-bold text-amber-500 dark:text-amber-400 mt-3 relative z-10">
                  {activeCourses}
                </h2>
              </div>
              <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[40px] group-hover:bg-emerald-500/20 transition duration-500 rounded-full"></div>
                <p className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase tracking-wider relative z-10">Completed</p>
                <h2 className="text-5xl font-bold text-emerald-500 dark:text-emerald-400 mt-3 relative z-10">
                  {completedCourses}
                </h2>
              </div>
            </div>

            {/* CHART SECTION */}
            <div className="md:col-span-1 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col items-center justify-center min-h-[200px]">
              {totalCourses > 0 ? (
                <ResponsiveContainer width="100%" height={150}>
                  <PieChart>
                    <Pie data={chartData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={5} dataKey="value">
                      {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">No data</p>
              )}
            </div>
          </div>

          {/* COURSE DIRECTORY */}
          <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">All Courses Directory</h2>
            <div className="relative w-full sm:w-72">
              <input type="text" placeholder="Search courses..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 dark:text-white transition shadow-sm"/>
              <Search className="absolute left-3.5 top-2.5 text-slate-400" size={18} />
            </div>
          </div>

          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] overflow-hidden">
            <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredCourses.length === 0 && <p className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">No courses found.</p>}
              {filteredCourses.map((course) => {
                const status = getProgressStatus(course.progress);
                return (
                  <div key={course._id} className="p-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 hover:bg-white/50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-slate-900 dark:text-white font-bold text-lg">{course.title}</h3>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${status.color}`}>{status.label}</span>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-1">{course.description}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8">
                      <div className="flex items-center gap-3 min-w-[120px]">
                        <div className="w-24 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full h-2 overflow-hidden">
                          <div className="bg-gradient-to-r from-violet-500 to-fuchsia-500 h-full rounded-full" style={{ width: `${course.progress}%` }}></div>
                        </div>
                        <span className="text-sm font-bold text-violet-600 dark:text-violet-400">{course.progress}%</span>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => navigate(`/edit-course/${course._id}`)} className="px-4 py-2 rounded-full bg-white/50 dark:bg-slate-800/50 border border-white dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-violet-600 transition text-sm font-semibold shadow-sm hover:shadow">Edit</button>
                        <button onClick={() => handleDeleteCourse(course._id)} className="px-4 py-2 rounded-full bg-white/50 dark:bg-slate-800/50 border border-white dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 transition text-sm font-semibold shadow-sm hover:shadow">Delete</button>
                      </div>
                    </div>
                  </div>
                )})}
            </div>
          </div>
        </>
      ) : (
        <>
          {/* USER DIRECTORY */}
          <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">All Users Directory</h2>
            <div className="relative w-full sm:w-72">
              <input type="text" placeholder="Search users by name or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2.5 bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 dark:text-white transition shadow-sm"/>
              <Search className="absolute left-3.5 top-2.5 text-slate-400" size={18} />
            </div>
          </div>

          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] overflow-hidden">
            <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {filteredUsers.length === 0 && <p className="p-8 text-center text-slate-500 dark:text-slate-400 font-medium">No users found.</p>}
              {filteredUsers.map((user) => (
                <div key={user._id} className="p-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 hover:bg-white/50 dark:hover:bg-slate-800/50 transition-colors">
                  
                  {/* USER INFO */}
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                      {user.role === 'admin' ? <Shield size={20} className="text-violet-500" /> : <UserIcon size={20} />}
                    </div>
                    <div>
                      <h3 className="text-slate-900 dark:text-white font-bold text-lg flex items-center gap-2">
                        {user.name}
                        {user.role === 'admin' && <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 border border-violet-200 dark:border-violet-800">Admin</span>}
                      </h3>
                      <p className="text-slate-500 dark:text-slate-400 text-sm">{user.email}</p>
                    </div>
                  </div>

                  {/* USER ACTIONS */}
                  <div className="flex gap-2 items-center">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user._id, e.target.value)}
                      className="px-3 py-2 rounded-full bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-semibold outline-none focus:ring-2 focus:ring-violet-500/50"
                    >
                      <option value="user">User</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button onClick={() => handleDeleteUser(user._id)} className="p-2 rounded-full bg-white/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400 transition shadow-sm hover:shadow">
                      <UserX size={18} />
                    </button>
                  </div>

                </div>
              ))}
            </div>
          </div>
        </>
      )}

    </div>
  );
}

export default AdminDashboard;