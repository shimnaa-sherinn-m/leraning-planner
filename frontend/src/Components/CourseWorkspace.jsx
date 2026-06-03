/* eslint-disable */
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api";
import { Plus, Trash2, BookOpen, ListTodo, CalendarDays, Play, Square, Timer, Link as LinkIcon, ExternalLink, Columns, List, Printer, Edit3, Check, X } from "lucide-react";
import toast from "react-hot-toast";

// Extracted Pomodoro Timer Component for individual tasks
const TaskTimer = ({ task, onLogTime }) => {
  const [mode, setMode] = useState("work"); // 'work' (25m), 'short' (5m)
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60);

  const getModeTime = (m) => {
    return m === "work" ? 25 * 60 : 5 * 60;
  };

  useEffect(() => {
    setTimeLeft(getModeTime(mode));
    setIsActive(false);
  }, [mode]);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      playBeep();
      setIsActive(false);
      
      const loggedMins = Math.floor(getModeTime(mode) / 60);
      onLogTime(task._id, loggedMins);
      toast.success(`Session completed: ${task.title}`);
      setTimeLeft(getModeTime(mode));
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, task, mode]);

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

  const handleManualLog = () => {
    const elapsedSeconds = getModeTime(mode) - timeLeft;
    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    if (elapsedMinutes < 1) {
      toast.error("Focus for at least 1 minute to log time!");
      return;
    }
    onLogTime(task._id, elapsedMinutes);
    toast.success(`Logged ${elapsedMinutes}m of focus to task.`);
    setTimeLeft(getModeTime(mode));
    setIsActive(false);
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = ((getModeTime(mode) - timeLeft) / getModeTime(mode)) * 100;

  return (
    <div className="flex flex-col gap-3 mt-4 p-4 bg-violet-50/50 dark:bg-violet-950/20 rounded-2xl border border-violet-100 dark:border-violet-900/30">
      <div className="flex justify-between items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-violet-700 dark:text-violet-300">
          <Timer size={14} />
          <span>Timer: {formatTime(timeLeft)}</span>
        </div>
        
        <div className="flex bg-slate-200/50 dark:bg-slate-800 p-0.5 rounded-lg">
          <button 
            onClick={() => setMode("work")}
            className={`px-2 py-0.5 text-[10px] font-bold rounded ${mode === 'work' ? 'bg-white dark:bg-slate-700 text-violet-700 dark:text-violet-300 shadow-sm' : 'text-slate-500'}`}
          >
            Focus (25m)
          </button>
          <button 
            onClick={() => setMode("short")}
            className={`px-2 py-0.5 text-[10px] font-bold rounded ${mode === 'short' ? 'bg-white dark:bg-slate-700 text-violet-700 dark:text-violet-300 shadow-sm' : 'text-slate-500'}`}
          >
            Break (5m)
          </button>
        </div>
      </div>

      <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
        <div className="bg-violet-500 h-full rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }}></div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-2">
          <button 
            onClick={() => setIsActive(!isActive)}
            className={`px-3 py-1 rounded-full text-xs font-bold text-white transition ${isActive ? 'bg-amber-500 hover:bg-amber-600' : 'bg-violet-600 hover:bg-violet-700'}`}
          >
            {isActive ? 'Pause' : 'Start'}
          </button>
          <button 
            onClick={() => { setIsActive(false); setTimeLeft(getModeTime(mode)); }}
            className="px-3 py-1 rounded-full border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-900 transition"
          >
            Reset
          </button>
        </div>

        {timeLeft < getModeTime(mode) && (
          <button 
            onClick={handleManualLog}
            className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:underline"
          >
            Log {Math.floor((getModeTime(mode) - timeLeft) / 60)}m
          </button>
        )}

        <span className="text-[10px] font-bold text-slate-400">{task.timeSpent || 0}m focused</span>
      </div>
    </div>
  );
};

export default function CourseWorkspace() {
  const { courseId } = useParams();
  const token = localStorage.getItem("token");

  const [activeTab, setActiveTab] = useState("tasks");
  const [course, setCourse] = useState(null);
  const [taskView, setTaskView] = useState("list"); // 'list' or 'kanban'
  
  // Tasks State
  const [tasks, setTasks] = useState([]);
  const [taskForm, setTaskForm] = useState({ title: "", description: "", dueDate: "", priority: "medium" });
  const [editingTask, setEditingTask] = useState(null);

  // Notes State
  const [newNote, setNewNote] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");

  // Resources State
  const [newResource, setNewResource] = useState({ title: "", url: "" });
  const [editingResourceId, setEditingResourceId] = useState(null);
  const [editingResourceForm, setEditingResourceForm] = useState({ title: "", url: "" });

  // Study Plan Milestone state
  const [customMilestoneForm, setCustomMilestoneForm] = useState({ task: "", date: "" });

  const fetchCourseData = async () => {
    try {
      const res = await API.get(`/courses/getcourse/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await API.get(`/tasks/course/${courseId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchCourseData();
    fetchTasks();
  }, []);

  // --- TASK LOGIC ---
  const handleCreateTask = async () => {
    if (!taskForm.title) return toast.error("Title required");
    try {
      await API.post("/tasks/create", { ...taskForm, courseId }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTaskForm({ title: "", description: "", dueDate: "", priority: "medium" });
      fetchTasks();
      toast.success("Task created");
    } catch (err) {
      toast.error("Failed to create task");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await API.put(`/tasks/${id}`, { status }, { headers: { Authorization: `Bearer ${token}` } });
      fetchTasks();
    } catch (err) { console.log(err); }
  };

  const handleDeleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchTasks();
      toast.success("Task deleted");
    } catch (err) { console.log(err); }
  };

  const logTimeSpent = async (taskId, minutes) => {
    try {
      await API.put(`/tasks/${taskId}/time`, { timeToAdd: minutes }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchTasks();
    } catch (err) {
      toast.error("Failed to log time");
    }
  };

  // --- TASKS EDIT LOGIC ---
  const handleUpdateTask = async () => {
    if (!editingTask?.title) return toast.error("Title is required");
    try {
      await API.put(`/tasks/${editingTask._id}`, editingTask, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEditingTask(null);
      fetchTasks();
      toast.success("Task updated");
    } catch (err) {
      toast.error("Failed to update task");
    }
  };

  // --- NOTES LOGIC ---
  const handleAddNote = async () => {
    if (!newNote) return;
    try {
      const res = await API.post(`/courses/${courseId}/notes`, { text: newNote }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data.course);
      setNewNote("");
      toast.success("Note added");
    } catch (err) {
      toast.error("Failed to add note");
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;
    try {
      const res = await API.delete(`/courses/${courseId}/notes/${noteId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data.course);
      toast.success("Note deleted");
    } catch (err) {
      toast.error("Failed to delete note");
    }
  };

  const handleUpdateNote = async (noteId) => {
    if (!editingNoteText) return toast.error("Note content cannot be empty");
    try {
      const res = await API.put(`/courses/${courseId}/notes/${noteId}`, { text: editingNoteText }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data.course);
      setEditingNoteId(null);
      setEditingNoteText("");
      toast.success("Note updated");
    } catch (err) {
      toast.error("Failed to update note");
    }
  };

  // --- RESOURCES LOGIC ---
  const handleAddResource = async () => {
    if (!newResource.title || !newResource.url) return toast.error("Please fill both title and URL");
    try {
      const res = await API.post(`/courses/${courseId}/resources`, newResource, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data.course);
      setNewResource({ title: "", url: "" });
      toast.success("Resource added");
    } catch (err) {
      toast.error("Failed to add resource");
    }
  };

  const handleDeleteResource = async (resourceId) => {
    if (!window.confirm("Are you sure you want to delete this resource link?")) return;
    try {
      const res = await API.delete(`/courses/${courseId}/resources/${resourceId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data.course);
      toast.success("Resource deleted");
    } catch (err) {
      toast.error("Failed to delete resource");
    }
  };

  const handleUpdateResource = async (resourceId) => {
    if (!editingResourceForm.title || !editingResourceForm.url) return toast.error("All fields are required");
    try {
      const res = await API.put(`/courses/${courseId}/resources/${resourceId}`, editingResourceForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data.course);
      setEditingResourceId(null);
      setEditingResourceForm({ title: "", url: "" });
      toast.success("Resource updated");
    } catch (err) {
      toast.error("Failed to update resource");
    }
  };

  // --- STUDY PLAN LOGIC ---
  const handleGeneratePlan = async () => {
    try {
      const res = await API.post(`/courses/${courseId}/study-plan`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data.course);
      toast.success("Study plan generated!");
    } catch (err) {
      toast.error(err.response?.data || "Failed to generate plan");
    }
  };

  const handleToggleMilestone = async (milestoneId) => {
    try {
      const res = await API.put(`/courses/${courseId}/study-plan/${milestoneId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data.course);
      toast.success("Milestone status updated");
    } catch (err) {
      toast.error("Failed to update milestone status");
    }
  };

  const handleDeleteMilestone = async (milestoneId) => {
    if (!window.confirm("Are you sure you want to delete this milestone?")) return;
    try {
      const res = await API.delete(`/courses/${courseId}/study-plan/${milestoneId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data.course);
      toast.success("Milestone deleted");
    } catch (err) {
      toast.error("Failed to delete milestone");
    }
  };

  const handleAddCustomMilestone = async () => {
    if (!customMilestoneForm.task) return toast.error("Milestone title required");
    try {
      const res = await API.post(`/courses/${courseId}/study-plan/custom`, customMilestoneForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCourse(res.data.course);
      setCustomMilestoneForm({ task: "", date: "" });
      toast.success("Milestone added");
    } catch (err) {
      toast.error("Failed to add milestone");
    }
  };

  const handleExport = () => {
    window.print();
  };

  const getStatusStyle = (status) => {
    if (status === "todo") return "bg-slate-100 text-slate-600";
    if (status === "in_progress") return "bg-blue-100 text-blue-600";
    return "bg-emerald-100 text-emerald-600";
  };
  
  const getPriorityStyle = (priority) => {
    if (priority === "high") return "bg-red-100 text-red-600";
    if (priority === "low") return "bg-slate-100 text-slate-600";
    return "bg-orange-100 text-orange-600";
  };

  if (!course) return <div className="p-10 text-center">Loading Workspace...</div>;

  return (
    <div className="py-10 max-w-7xl mx-auto px-4">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <BookOpen className="text-violet-500" size={32} />
          {course.title} Workspace
        </h1>
        <p className="text-slate-500 mt-2">Manage tasks, notes, links, and your study plan in one place.</p>
      </div>

      {/* TABS */}
      <div className="flex gap-4 mb-8 border-b border-slate-200 dark:border-slate-800 pb-px overflow-x-auto hide-scrollbar">
        <button 
          onClick={() => setActiveTab("tasks")}
          className={`pb-3 font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${activeTab === "tasks" ? "border-violet-500 text-violet-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
        >
          <ListTodo size={18} /> Tasks
        </button>
        <button 
          onClick={() => setActiveTab("notes")}
          className={`pb-3 font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${activeTab === "notes" ? "border-violet-500 text-violet-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
        >
          <BookOpen size={18} /> Notes
        </button>
        <button 
          onClick={() => setActiveTab("resources")}
          className={`pb-3 font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${activeTab === "resources" ? "border-violet-500 text-violet-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
        >
          <LinkIcon size={18} /> Resources
        </button>
        <button 
          onClick={() => setActiveTab("plan")}
          className={`pb-3 font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${activeTab === "plan" ? "border-violet-500 text-violet-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
        >
          <CalendarDays size={18} /> Study Plan
        </button>
      </div>

      {/* TASKS TAB */}
      {activeTab === "tasks" && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow mb-10">
            <h2 className="text-lg font-bold mb-4 text-slate-800 dark:text-white">Add New Task</h2>
            <div className="grid md:grid-cols-4 gap-4">
              <input type="text" placeholder="Task title" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} className="p-3 rounded-xl border bg-white/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none print:hidden" />
              <input type="text" placeholder="Description" value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} className="p-3 rounded-xl border bg-white/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none print:hidden" />
              <input type="date" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} className="p-3 rounded-xl border bg-white/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none print:hidden" />
              <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })} className="p-3 rounded-xl border bg-white/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none print:hidden">
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>
            <div className="flex justify-between items-center mt-5">
              <button onClick={handleCreateTask} className="px-6 py-3 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white flex items-center gap-2 hover:-translate-y-0.5 transition shadow-lg print:hidden">
                <Plus size={18} /> Add Task
              </button>
              <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg print:hidden">
                <button onClick={() => setTaskView("list")} className={`p-2 rounded-md transition ${taskView === "list" ? "bg-white dark:bg-slate-700 shadow-sm text-violet-600 dark:text-violet-400" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}><List size={18} /></button>
                <button onClick={() => setTaskView("kanban")} className={`p-2 rounded-md transition ${taskView === "kanban" ? "bg-white dark:bg-slate-700 shadow-sm text-violet-600 dark:text-violet-400" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"}`}><Columns size={18} /></button>
              </div>
            </div>
          </div>

          {taskView === "list" ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tasks.length === 0 && <p className="text-slate-400">No tasks yet.</p>}
              {tasks.map((task) => (
                <div key={task._id} className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow hover:shadow-lg transition flex flex-col print:shadow-none print:border-slate-300">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-slate-800 dark:text-white">{task.title}</h3>
                  <div className="flex gap-1.5 items-center">
                     <button onClick={() => setEditingTask(task)} className="p-1 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-violet-600 hover:border-violet-200 transition"><Edit3 size={12} /></button>
                     <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full ${getPriorityStyle(task.priority)}`}>{task.priority}</span>
                     <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full ${getStatusStyle(task.status)}`}>{task.status.replace('_', ' ')}</span>
                  </div>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 flex-1">{task.description}</p>
                
                {/* POMODORO TIMER */}
                {task.status !== "completed" && <TaskTimer task={task} onLogTime={logTimeSpent} />}

                <div className="mt-6 space-y-3">
                  <select value={task.status} onChange={(e) => handleStatusChange(task._id, e.target.value)} className="w-full p-2 rounded-xl border bg-white/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-sm print:hidden">
                    <option value="todo">Todo</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <button onClick={() => handleDeleteTask(task._id)} className="w-full py-2 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 hover:bg-red-100 flex items-center justify-center gap-2 text-sm font-semibold transition print:hidden">
                    <Trash2 size={16} /> Delete Task
                  </button>
                </div>
              </div>
            ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {["todo", "in_progress", "completed"].map(colStatus => (
                <div 
                  key={colStatus} 
                  className="bg-slate-50/50 dark:bg-slate-900/50 rounded-3xl p-4 min-h-[500px]"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const taskId = e.dataTransfer.getData("taskId");
                    if(taskId) handleStatusChange(taskId, colStatus);
                  }}
                >
                  <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4 capitalize flex items-center justify-between">
                    {colStatus.replace('_', ' ')}
                    <span className="bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs px-2 py-1 rounded-full">{tasks.filter(t => t.status === colStatus).length}</span>
                  </h3>
                  <div className="space-y-4">
                    {tasks.filter(t => t.status === colStatus).map(task => (
                      <div 
                        key={task._id} 
                        draggable
                        onDragStart={(e) => e.dataTransfer.setData("taskId", task._id)}
                        className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-bold text-slate-800 dark:text-white text-sm">{task.title}</h4>
                          <div className="flex gap-1.5 items-center">
                            <button onClick={() => setEditingTask(task)} className="p-1 rounded bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-605 text-slate-500 hover:text-violet-600 hover:bg-slate-100 dark:hover:bg-slate-650 transition"><Edit3 size={10} /></button>
                            <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full ${getPriorityStyle(task.priority)}`}>{task.priority}</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">{task.description}</p>
                        {task.status !== "completed" && <TaskTimer task={task} onLogTime={logTimeSpent} />}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* NOTES TAB */}
      {activeTab === "notes" && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 rounded-[2rem] p-6 shadow mb-8">
            <h2 className="text-lg font-bold mb-4 text-slate-800">Add a New Note</h2>
            <textarea 
              value={newNote} 
              onChange={(e) => setNewNote(e.target.value)} 
              placeholder="Jot down important concepts, links, or ideas..."
              className="w-full p-4 rounded-xl border bg-white/50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none focus:border-violet-400 min-h-[120px] print:hidden"
            />
            <div className="flex gap-3">
              <button onClick={handleAddNote} className="mt-4 px-6 py-2.5 rounded-full bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white flex items-center gap-2 transition print:hidden">
                <Plus size={18} /> Save Note
              </button>
              <button onClick={handleExport} className="mt-4 px-6 py-2.5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 hover:bg-violet-200 dark:hover:bg-violet-900/50 flex items-center gap-2 transition print:hidden">
                <Printer size={18} /> Export Notes
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {course.notes?.length === 0 && <p className="text-slate-400">No notes added yet.</p>}
            {course.notes?.map((note, idx) => (
              editingNoteId === note._id ? (
                <div key={idx} className="bg-amber-50/80 dark:bg-amber-950/20 dark:border-amber-900/50 border border-amber-100 rounded-2xl p-6 shadow-sm relative">
                  <textarea 
                    value={editingNoteText} 
                    onChange={(e) => setEditingNoteText(e.target.value)}
                    className="w-full p-3 rounded-xl border bg-white dark:bg-slate-800 border-amber-200 dark:border-amber-800/80 outline-none focus:border-amber-400 dark:text-white min-h-[80px]"
                  />
                  <div className="flex gap-2 mt-3 justify-end">
                    <button onClick={() => setEditingNoteId(null)} className="px-4 py-1.5 rounded-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold transition">Cancel</button>
                    <button onClick={() => handleUpdateNote(note._id)} className="px-4 py-1.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition">Save</button>
                  </div>
                </div>
              ) : (
                <div key={idx} className="bg-amber-50/80 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50 rounded-2xl p-6 shadow-sm relative group">
                  <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition duration-200">
                    <button onClick={() => { setEditingNoteId(note._id); setEditingNoteText(note.text); }} className="p-1.5 rounded-full bg-amber-100/50 hover:bg-amber-100 dark:bg-amber-900/30 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 transition"><Edit3 size={14} /></button>
                    <button onClick={() => handleDeleteNote(note._id)} className="p-1.5 rounded-full bg-amber-100/50 hover:bg-red-100 hover:text-red-600 dark:bg-amber-900/30 dark:hover:bg-red-950/40 text-amber-700 dark:text-amber-300 transition"><Trash2 size={14} /></button>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap pr-12">{note.text}</p>
                  <p className="text-xs text-slate-400 mt-4 font-medium">{new Date(note.date).toLocaleString()}</p>
                </div>
              )
            ))}
          </div>
        </div>
      )}

      {/* RESOURCES TAB */}
      {activeTab === "resources" && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 rounded-[2rem] p-6 shadow mb-8">
            <h2 className="text-lg font-bold mb-4 text-slate-800">Add a Resource Link</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <input 
                type="text" 
                placeholder="Resource Title (e.g. React Docs)" 
                value={newResource.title} 
                onChange={(e) => setNewResource({ ...newResource, title: e.target.value })} 
                className="p-3 rounded-xl border bg-white/50 border-slate-200 outline-none focus:border-violet-400"
              />
              <input 
                type="url" 
                placeholder="URL (https://...)" 
                value={newResource.url} 
                onChange={(e) => setNewResource({ ...newResource, url: e.target.value })} 
                className="p-3 rounded-xl border bg-white/50 border-slate-200 outline-none focus:border-violet-400"
              />
            </div>
            <button onClick={handleAddResource} className="mt-4 px-6 py-2.5 rounded-full bg-slate-800 hover:bg-slate-900 text-white flex items-center gap-2 transition">
              <Plus size={18} /> Save Link
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {course.resources?.length === 0 && <p className="text-slate-400 col-span-2">No resources added yet.</p>}
            {course.resources?.map((res, idx) => (
              editingResourceId === res._id ? (
                <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
                  <input 
                    type="text" 
                    value={editingResourceForm.title} 
                    onChange={(e) => setEditingResourceForm({ ...editingResourceForm, title: e.target.value })} 
                    placeholder="Resource Title"
                    className="w-full p-2.5 text-sm rounded-xl border bg-white/50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none dark:text-white"
                  />
                  <input 
                    type="url" 
                    value={editingResourceForm.url} 
                    onChange={(e) => setEditingResourceForm({ ...editingResourceForm, url: e.target.value })} 
                    placeholder="URL"
                    className="w-full p-2.5 text-sm rounded-xl border bg-white/50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none dark:text-white"
                  />
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => setEditingResourceId(null)} className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-205 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold transition">Cancel</button>
                    <button onClick={() => handleUpdateResource(res._id)} className="px-3 py-1.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition">Save</button>
                  </div>
                </div>
              ) : (
                <div 
                  key={idx} 
                  className="bg-white dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition flex items-center justify-between group"
                >
                  <a 
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 flex-1 min-w-0"
                  >
                    <div className="w-10 h-10 rounded-full bg-violet-50 dark:bg-violet-900/20 text-violet-500 flex items-center justify-center shrink-0">
                      <LinkIcon size={18} />
                    </div>
                    <div className="truncate">
                      <h4 className="font-bold text-slate-800 dark:text-white group-hover:text-violet-600 transition truncate">{res.title}</h4>
                      <p className="text-xs text-slate-400 truncate">{res.url}</p>
                    </div>
                  </a>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => { setEditingResourceId(res._id); setEditingResourceForm({ title: res.title, url: res.url }); }} 
                      className="p-2 rounded-xl text-slate-400 hover:text-violet-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button 
                      onClick={() => handleDeleteResource(res._id)} 
                      className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                    <ExternalLink size={14} className="text-slate-350 mr-1" />
                  </div>
                </div>
              )
            ))}
          </div>
        </div>
      )}

      {/* STUDY PLAN TAB */}
      {activeTab === "plan" && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow">
            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">AI-Assisted Study Plan</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Generate a timeline to complete your course by the due date.</p>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <button onClick={handleExport} className="flex-1 md:flex-none px-6 py-3 rounded-full bg-slate-150 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition flex items-center justify-center gap-2 font-semibold print:hidden">
                <Printer size={18} /> Export PDF
              </button>
              <button onClick={handleGeneratePlan} className="flex-1 md:flex-none px-6 py-3 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-semibold hover:shadow-lg transition flex items-center justify-center gap-2 print:hidden">
                Generate Plan
              </button>
            </div>
          </div>

          {/* Add Custom Milestone form */}
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow mb-8">
            <h2 className="text-lg font-bold mb-4 text-slate-800 dark:text-white">Add Custom Milestone</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <input 
                type="text" 
                placeholder="Milestone task (e.g. Finish Section 3)" 
                value={customMilestoneForm.task} 
                onChange={(e) => setCustomMilestoneForm({ ...customMilestoneForm, task: e.target.value })} 
                className="p-3 rounded-xl border bg-white/50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none focus:border-violet-400 dark:text-white"
              />
              <input 
                type="date" 
                value={customMilestoneForm.date} 
                onChange={(e) => setCustomMilestoneForm({ ...customMilestoneForm, date: e.target.value })} 
                className="p-3 rounded-xl border bg-white/50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none focus:border-violet-400 dark:text-white"
              />
              <button onClick={handleAddCustomMilestone} className="px-6 py-3 rounded-full bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white flex items-center justify-center gap-2 transition font-semibold">
                <Plus size={18} /> Add Milestone
              </button>
            </div>
          </div>

          <div className="relative border-l-2 border-indigo-100 dark:border-indigo-900/50 ml-4 space-y-8 pb-4">
            {course.studyPlan?.length === 0 && <p className="text-slate-400 ml-6">No study plan generated yet.</p>}
            {course.studyPlan?.map((milestone, idx) => (
              <div key={idx} className="relative pl-8 group">
                <div className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-4 border-white dark:border-slate-950 shadow-sm transition ${milestone.completed ? 'bg-emerald-500' : 'bg-indigo-500'}`}></div>
                <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white dark:border-slate-855 shadow-sm rounded-2xl p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <button 
                      onClick={() => handleToggleMilestone(milestone._id)}
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition shrink-0 ${milestone.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-350 hover:border-violet-500 text-transparent'}`}
                    >
                      <Check size={14} className="stroke-[3]" />
                    </button>
                    <div className="truncate">
                      <h4 className={`font-bold text-slate-800 dark:text-white mb-1 transition truncate ${milestone.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>{milestone.task}</h4>
                      <p className="text-xs text-indigo-650 dark:text-indigo-400 font-semibold">{new Date(milestone.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDeleteMilestone(milestone._id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition opacity-0 group-hover:opacity-100 duration-200"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* EDIT TASK MODAL */}
      {editingTask && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative animate-in fade-in zoom-in-95 duration-205">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Edit Task</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Title</label>
                <input 
                  type="text" 
                  value={editingTask.title} 
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })} 
                  className="w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none dark:text-white" 
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Description</label>
                <textarea 
                  value={editingTask.description} 
                  onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })} 
                  className="w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none dark:text-white min-h-[80px]" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Due Date</label>
                  <input 
                    type="date" 
                    value={editingTask.dueDate ? editingTask.dueDate.substring(0, 10) : ""} 
                    onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })} 
                    className="w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none dark:text-white" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Priority</label>
                  <select 
                    value={editingTask.priority} 
                    onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value })} 
                    className="w-full p-3 rounded-xl border bg-white/50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none dark:text-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button 
                onClick={() => setEditingTask(null)} 
                className="px-5 py-2.5 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateTask} 
                className="px-6 py-2.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold shadow hover:shadow-md transition"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
