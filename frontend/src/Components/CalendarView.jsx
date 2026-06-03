import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from "lucide-react";
import API from "../api";

function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await API.get("/courses/getcourses", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCourses(res.data);
      } catch (err) {
        console.log(err);
      }
    };
    fetchCourses();
  }, []);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get courses with deadlines
  const upcomingDeadlines = courses.filter(c => c.dueDate && c.progress < 100);

  return (
    <div className="py-10 relative">
      {/* HEADER */}
      <div className="mb-10">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <CalendarIcon className="text-violet-500" size={36} />
          Deadline Calendar
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Visual overview of your upcoming course milestones.</p>
      </div>

      <div className="bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border border-white/80 dark:border-slate-800 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        
        {/* CALENDAR CONTROLS */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            {format(currentDate, "MMMM yyyy")}
          </h2>
          <div className="flex gap-2">
            <button onClick={prevMonth} className="p-2 bg-white/50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 transition">
              <ChevronLeft className="text-slate-600 dark:text-slate-300" size={20} />
            </button>
            <button onClick={nextMonth} className="p-2 bg-white/50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full hover:bg-slate-50 dark:hover:bg-slate-700 transition">
              <ChevronRight className="text-slate-600 dark:text-slate-300" size={20} />
            </button>
          </div>
        </div>

        {/* CALENDAR GRID */}
        <div className="p-6">
          <div className="grid grid-cols-7 gap-4 mb-4">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
              <div key={day} className="text-center font-bold text-slate-400 text-sm uppercase tracking-wider">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-4">
            {/* Offset empty days for start of month */}
            {Array.from({ length: monthStart.getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="h-28 rounded-2xl border border-transparent"></div>
            ))}

            {monthDays.map(day => {
              const dayCourses = upcomingDeadlines.filter(c => isSameDay(new Date(c.dueDate), day));
              const isToday = isSameDay(day, new Date());
              const isCurrentMonth = isSameMonth(day, currentDate);

              return (
                <div 
                  key={day.toString()} 
                  className={`h-28 rounded-2xl border p-2 transition-all relative group overflow-hidden ${
                    isToday ? 'bg-violet-50 dark:bg-violet-900/20 border-violet-200 dark:border-violet-800' : 
                    isCurrentMonth ? 'bg-white/50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-700 hover:border-violet-300 dark:hover:border-violet-600' : 'bg-transparent border-transparent opacity-50'
                  }`}
                >
                  <span className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full mb-1 ${
                    isToday ? 'bg-violet-500 text-white shadow-md' : 'text-slate-600 dark:text-slate-300'
                  }`}>
                    {format(day, "d")}
                  </span>

                  <div className="flex flex-col gap-1 overflow-y-auto max-h-[4.5rem] pr-1 custom-scrollbar">
                    {dayCourses.map(course => (
                      <div 
                        key={course._id}
                        onClick={() => navigate(`/edit-course/${course._id}`)}
                        className="text-[10px] leading-tight font-semibold bg-violet-100/80 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300 px-2 py-1 rounded truncate cursor-pointer hover:bg-violet-200 dark:hover:bg-violet-800 transition"
                        title={course.title}
                      >
                        {course.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}

export default CalendarView;
