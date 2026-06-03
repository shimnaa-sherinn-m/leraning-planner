
import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
  title: String,
  description: String,
  progress: { type: Number, default: 0 },
  dueDate: Date,

  thumbnail: {
    type: String,
    default: "https://via.placeholder.com/400x200"
  },

  notes: [{
    text: String,
    date: { type: Date, default: Date.now }
  }],

  resources: [{
    title: String,
    url: String,
    date: { type: Date, default: Date.now }
  }],

  studyPlan: [{
    date: Date,
    task: String,
    completed: { type: Boolean, default: false }
  }],

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
});

export default mongoose.model("Course", courseSchema);