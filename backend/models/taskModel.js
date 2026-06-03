import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {

 title: {
      type: String,
      required: true,
    },
    description: String,

    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    status: {
      type: String,
      enum: ["todo", "in_progress", "completed"],
      default: "todo",
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
    },

    timeSpent: {
      type: Number,
      default: 0, // time spent in minutes
    },

    dueDate: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);