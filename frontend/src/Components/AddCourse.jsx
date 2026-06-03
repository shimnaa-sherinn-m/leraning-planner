import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import toast from "react-hot-toast";

function AddCourse() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [image, setImage] = useState(null);
  const navigate = useNavigate();

  const handleAdd = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    if (dueDate) formData.append("dueDate", dueDate);
    if (image) formData.append("image", image);

    try {
      await API.post(
        "/courses/addcourse",
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      toast.success("Course added 🚀");

      setTimeout(() => {
        navigate("/dashboard");
      }, 600);

    } catch (err) {
      console.log(err);
      toast.error("Failed to add course ❌");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-white font-sans relative overflow-hidden selection:bg-violet-200 dark:selection:bg-violet-900/50">
      
      {/*  Background */}
      <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-teal-400/20 blur-[100px] rounded-full mix-blend-multiply pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-violet-400/20 blur-[100px] rounded-full mix-blend-multiply pointer-events-none"></div>

      <form
        onSubmit={handleAdd}
        className="w-[28rem] bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border border-white dark:border-slate-800 p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative z-10"
      >
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
            Add New Course
          </h2>
          <button 
            type="button" 
            onClick={() => navigate(-1)}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition bg-white/50 dark:bg-slate-800/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/80 dark:border-slate-700 text-sm font-semibold shadow-sm hover:shadow"
          >
            Cancel
          </button>
        </div>

        <div className="mb-5">
          <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5 ml-1">Course Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Introduction to React"
            className="w-full p-3.5 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/80 dark:border-slate-700 outline-none focus:border-violet-400 dark:focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:focus:ring-violet-500/20 transition shadow-sm text-slate-800 dark:text-white placeholder:text-slate-400"
            required
          />
        </div>

        <div className="mb-5">
          <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5 ml-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Briefly describe what this course is about"
            className="w-full p-3.5 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/80 dark:border-slate-700 outline-none focus:border-violet-400 dark:focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:focus:ring-violet-500/20 transition shadow-sm text-slate-800 dark:text-white placeholder:text-slate-400 h-28 resize-none"
            required
          />
        </div>

        <div className="mb-5">
          <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5 ml-1">Target Completion Date (Optional)</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full p-3.5 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/80 dark:border-slate-700 outline-none focus:border-violet-400 dark:focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:focus:ring-violet-500/20 transition shadow-sm text-slate-800 dark:text-white placeholder:text-slate-400"
          />
        </div>
        
        <div className="mb-8">
          <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5 ml-1">Course Thumbnail (Optional)</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
            className="w-full p-2.5 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/80 dark:border-slate-700 outline-none transition shadow-sm text-slate-800 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 dark:file:bg-violet-900/30 dark:file:text-violet-400"
          />
        </div>

        <button
          type="submit"
          className="w-full py-3.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:opacity-90 text-white rounded-full font-semibold transition duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5"
        >
          Create Course
        </button>
      </form>
    </div>
  );
}

export default AddCourse;