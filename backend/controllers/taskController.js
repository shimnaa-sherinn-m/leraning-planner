import Task from "../models/taskModel.js";
import Course from "../models/courseModel.js";
import User from "../models/userModel.js";


const updateCourseProgress = async (courseId) => {
  const tasks = await Task.find({ courseId });

  const total = tasks.length;
  const completed = tasks.filter(t => t.status === "completed").length;

  const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

  await Course.findByIdAndUpdate(courseId, { progress });
};


export const createTask = async (req, res) => {
  try {
    const { title, description, courseId, dueDate, priority } = req.body;

    const task = await Task.create({
      title,
      description,
      courseId,
      dueDate,
      priority: priority || "medium",
    });

    await updateCourseProgress(courseId);

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: "Create task failed", error: err.message });
  }
};


export const getTasksByCourse = async (req, res) => {
  try {
    const tasks = await Task.find({ courseId: req.params.courseId })
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Fetch tasks failed" });
  }
};


export const getAllUserTasks = async (req, res) => {
  try {
    
    const courses = await Course.find({ userId: req.user.id }).select('_id');
    const courseIds = courses.map(c => c._id);
    
   
    const tasks = await Task.find({ courseId: { $in: courseIds } });
    
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Fetch user tasks failed" });
  }
};


export const updateTask = async (req, res) => {
  try {
    const { title, description, status, dueDate, priority, timeSpent } = req.body;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status, dueDate, priority, timeSpent },
      { new: true }
    );

    await updateCourseProgress(task.courseId);

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Update task failed" });
  }
};


export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    await updateCourseProgress(task.courseId);

    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete task failed" });
  }
};


export const logTimeSpent = async (req, res) => {
  try {
    const { timeToAdd } = req.body; // in minutes
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.timeSpent = (task.timeSpent || 0) + timeToAdd;
    if (task.status === "todo") {
      task.status = "in_progress";
    }
    await task.save();
    
    
    await User.findByIdAndUpdate(req.user.id, {
      $push: { focusSessions: { date: new Date(), duration: timeToAdd } }
    });
    
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: "Failed to log time" });
  }
};