




import { useEffect, useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

function CourseList() {
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const getCourses = async () => {
    try {
      const res = await API.get("/courses/getcourses", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCourses(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getCourses();
  }, []);

  const handleDelete = async (id) => {
    await API.delete(`/courses/delete/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    getCourses();
  };

  return (
    <div className="grid md:grid-cols-2 gap-4">
{courses.map((course) => {

  const progress = course.progress || 0;

  const getStatus = () => {
    if (progress === 100) return "Completed";
    if (progress >= 50) return "In Progress";
    return "Started";
  };

  const statusColor =
    progress === 100
      ? "bg-green-500/20 text-green-400"
      : progress >= 50
      ? "bg-yellow-500/20 text-yellow-300"
      : "bg-blue-500/20 text-blue-300";

  return (
    <div
      key={course._id}
      className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-md hover:scale-[1.02] transition"
    >

      {/* TITLE */}
      <div className="flex justify-between items-start">

        <h2 className="text-lg font-semibold text-indigo-300">
          {course.title}
        </h2>

        <span className={`text-xs px-3 py-1 rounded-full ${statusColor}`}>
          {getStatus()}
        </span>

      </div>

      {/* DESCRIPTION */}
      <p className="text-gray-300 mt-2 text-sm">
        {course.description}
      </p>

      {/* PROGRESS BAR */}
      <div className="mt-4">

        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Progress</span>
          <span>{progress}%</span>
        </div>

        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

      </div>

      {/* BUTTONS */}
      <div className="flex gap-3 mt-5">

        <button
          onClick={() => navigate(`/edit-course/${course._id}`)}
          className="px-4 py-1.5 text-sm rounded-lg bg-blue-500 hover:bg-blue-600 transition"
        >
          Edit
        </button>

        <button
          onClick={() => handleDelete(course._id)}
          className="px-4 py-1.5 text-sm rounded-lg bg-red-500 hover:bg-red-600 transition"
        >
          Delete
        </button>

      </div>

    </div>
  );
})}

    </div>
  );
}

export default CourseList;