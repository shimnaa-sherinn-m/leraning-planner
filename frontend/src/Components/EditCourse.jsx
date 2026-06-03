import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Calendar, FileText, Send, Sparkles } from "lucide-react";
import API from "../api";
import toast from "react-hot-toast";

function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [progress, setProgress] = useState(0);
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [studyPlan, setStudyPlan] = useState([]);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  const token = localStorage.getItem("token");

  // COURSE DATA 
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await API.get(`/courses/getcourse/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        setTitle(res.data.title || "");
        setDescription(res.data.description || "");
        setProgress(res.data.progress || 0);
        setNotes(res.data.notes || []);
        setStudyPlan(res.data.studyPlan || []);
        
        if (res.data.dueDate) {
          const date = new Date(res.data.dueDate);
          setDueDate(date.toISOString().split('T')[0]);
        }
      } catch (err) {
        console.log("ERROR:", err.response?.data || err.message);
      }
    };
    fetchCourse();
  }, [id, token]);

  // UPDATE COURSE
  const handleUpdate = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("progress", Number(progress));
    if (dueDate) formData.append("dueDate", dueDate);
    if (image) formData.append("image", image);

    try {
      await API.put(
        `/courses/updatecourse/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      toast.success("Course updated ✅");
      setTimeout(() => navigate(-1), 600);

    } catch (err) {
      console.log(err.response?.data);
      toast.error(err.response?.data?.msg || "Update failed");
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    try {
      const res = await API.post(`courses/${id}/notes`, { text: newNote }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotes(res.data.course.notes);
      setNewNote("");
      toast.success("Note added");
    } catch (err) {
      toast.error("Failed to add note");
    }
  };

  const handleGeneratePlan = async () => {
    setIsGeneratingPlan(true);
    try {
      const res = await API.post(`courses/${id}/study-plan`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudyPlan(res.data.course.studyPlan);
      toast.success("Study plan generated! 🚀");
    } catch (err) {
      toast.error(err.response?.data || "Failed to generate plan");
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-6 flex items-start justify-center bg-[#F8FAFC] dark:bg-slate-950 text-slate-800 dark:text-white font-sans relative overflow-hidden selection:bg-violet-200 dark:selection:bg-violet-900/50">
      
      {/* Soft Cosmic Orbs Background */}
      <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-teal-400/20 blur-[100px] rounded-full mix-blend-multiply pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-violet-400/20 blur-[100px] rounded-full mix-blend-multiply pointer-events-none"></div>

      <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 relative z-10">
        
        {/* EDIT FORM */}
        <form
          onSubmit={handleUpdate}
          className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border border-white dark:border-slate-800 p-8 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
        >
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">
              Edit Course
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
              placeholder="Enter course title"
              className="w-full p-3.5 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/80 dark:border-slate-700 outline-none focus:border-violet-400 dark:focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:focus:ring-violet-500/20 transition shadow-sm text-slate-800 dark:text-white placeholder:text-slate-400"
              required
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5 ml-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter course description"
              className="w-full p-3.5 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/80 dark:border-slate-700 outline-none focus:border-violet-400 dark:focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:focus:ring-violet-500/20 transition shadow-sm text-slate-800 dark:text-white placeholder:text-slate-400 h-28 resize-none"
              required
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5 ml-1">Target Completion Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/80 dark:border-slate-700 outline-none focus:border-violet-400 dark:focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 dark:focus:ring-violet-500/20 transition shadow-sm text-slate-800 dark:text-white placeholder:text-slate-400"
            />
          </div>
          
          <div className="mb-8">
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5 ml-1">Course Thumbnail (Optional update)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files[0])}
              className="w-full p-2.5 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-white/80 dark:border-slate-700 outline-none transition shadow-sm text-slate-800 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100 dark:file:bg-violet-900/30 dark:file:text-violet-400"
            />
          </div>

          <div className="mb-8">
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 ml-1">Learning Progress</label>
              <span className="text-sm font-bold text-violet-700 dark:text-violet-300 bg-violet-100/80 dark:bg-violet-900/40 px-3 py-1 rounded-full border border-violet-200 dark:border-violet-800">{progress}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(e.target.value)}
              className="w-full h-2 bg-slate-200/80 dark:bg-slate-700/80 rounded-lg appearance-none cursor-pointer accent-violet-600 dark:accent-violet-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:opacity-90 text-white rounded-full font-semibold transition duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5"
          >
            Save Changes
          </button>
        </form>

        {/* SIDEBAR: NOTES & STUDY PLAN */}
        <div className="flex flex-col gap-6">
          
          {/* AI STUDY PLANNER */}
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border border-white dark:border-slate-800 p-6 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <Sparkles className="text-violet-500" size={20} />
              AI Study Planner
            </h3>
            
            {studyPlan.length > 0 ? (
              <div className="space-y-3 mt-4">
                {studyPlan.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-white/50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700">
                    <Calendar className="text-slate-400 mt-0.5 shrink-0" size={16} />
                    <div>
                      <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">{step.task}</p>
                      <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-1">Due: {new Date(step.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">No study plan generated yet. Set a due date and click below to auto-schedule your remaining progress.</p>
                <button
                  onClick={handleGeneratePlan}
                  disabled={isGeneratingPlan || !dueDate}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold transition shadow-sm ${!dueDate ? 'bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600' : 'bg-gradient-to-r from-emerald-400 to-teal-500 text-white hover:opacity-90'}`}
                >
                  {isGeneratingPlan ? "Generating..." : "Generate Study Plan"}
                </button>
              </div>
            )}
          </div>

          {/* NOTES SECTION */}
          <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-2xl border border-white dark:border-slate-800 p-6 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex-grow flex flex-col">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
              <FileText className="text-fuchsia-500" size={20} />
              Course Notes
            </h3>
            
            <div className="flex-grow overflow-y-auto max-h-60 mb-4 space-y-3 pr-2">
              {notes.length === 0 ? (
                <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-4">No notes added yet.</p>
              ) : (
                notes.map((note, idx) => (
                  <div key={idx} className="p-3 bg-fuchsia-50/50 dark:bg-fuchsia-900/10 border border-fuchsia-100 dark:border-fuchsia-900/30 rounded-xl">
                    <p className="text-sm text-slate-700 dark:text-slate-300">{note.text}</p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 text-right">{new Date(note.date).toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddNote} className="relative mt-auto">
              <input
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Type a new note..."
                className="w-full pl-4 pr-12 py-3 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-md border border-slate-200 dark:border-slate-700 outline-none focus:border-violet-400 dark:focus:border-violet-500 transition text-sm shadow-sm text-slate-800 dark:text-white placeholder:text-slate-400"
              />
              <button 
                type="submit"
                disabled={!newNote.trim()}
                className="absolute right-2 top-2 p-1.5 bg-violet-100 dark:bg-violet-900/50 text-violet-600 dark:text-violet-400 rounded-xl hover:bg-violet-200 dark:hover:bg-violet-900 transition disabled:opacity-50"
              >
                <Send size={16} />
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}

export default EditCourse;