
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../api";
import { Plus, Trash2 } from "lucide-react";

function TaskPage() {
  const { courseId } = useParams();
  const token = localStorage.getItem("token");

  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
  });

 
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
    fetchTasks();
  }, []);


  const handleCreate = async () => {
    if (!form.title) return alert("Title required");

    try {
      await API.post(
        "/tasks/create",
        { ...form, courseId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setForm({ title: "", description: "", dueDate: "" });
      fetchTasks();
    } catch (err) {
      console.log(err);
    }
  };

 
  const handleStatusChange = async (id, status) => {
    try {
      await API.put(
        `/tasks/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchTasks();
    } catch (err) {
      console.log(err);
    }
  };

  
  const handleDelete = async (id) => {
    try {
      await API.delete(`/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchTasks();
    } catch (err) {
      console.log(err);
    }
  };

  const getStatusStyle = (status) => {
    if (status === "todo")
      return "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
    if (status === "in_progress")
      return "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400";
    return "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400";
  };

  return (
    <div className="py-10">

      
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
          Task Manager
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2">
          Manage tasks for this course
        </p>
      </div>

     
      <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow mb-10">

        <h2 className="text-lg font-bold mb-4 text-slate-800 dark:text-white">
          Add New Task
        </h2>

        <div className="grid md:grid-cols-3 gap-4">

          <input
            type="text"
            placeholder="Task title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="p-3 rounded-xl border bg-white/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none"
          />

          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="p-3 rounded-xl border bg-white/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none"
          />

          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            className="p-3 rounded-xl border bg-white/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none"
          />
        </div>

        <button
          onClick={handleCreate}
          className="mt-5 px-6 py-3 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white flex items-center gap-2"
        >
          <Plus size={18} /> Add Task
        </button>
      </div>

      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

        {tasks.length === 0 && (
          <p className="text-slate-400">No tasks yet.</p>
        )}

        {tasks.map((task) => (
          <div
            key={task._id}
            className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] p-6 shadow hover:shadow-lg transition"
          >

            
            <div className="flex justify-between items-start mb-3">
              <h3 className="font-bold text-slate-800 dark:text-white">
                {task.title}
              </h3>

              <span className={`text-xs px-3 py-1 rounded-full ${getStatusStyle(task.status)}`}>
                {task.status}
              </span>
            </div>

          
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
              {task.description}
            </p>

           
            {task.dueDate && (
              <p className="text-xs text-slate-400 mb-4">
                Due: {new Date(task.dueDate).toLocaleDateString()}
              </p>
            )}

            
            <select
              value={task.status}
              onChange={(e) => handleStatusChange(task._id, e.target.value)}
              className="w-full mb-4 p-2 rounded-xl border bg-white/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            >
              <option value="todo">Todo</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            {/* DELETE */}
            <button
              onClick={() => handleDelete(task._id)}
              className="w-full py-2 rounded-xl bg-red-100 text-red-600 hover:bg-red-200 flex items-center justify-center gap-2"
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TaskPage;