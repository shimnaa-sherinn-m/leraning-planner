import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
  },
  weeklyGoal: { type: Number, default: 10 },
  focusSessions: [{
    date: { type: Date, default: Date.now },
    duration: Number
  }]
}, { timestamps: true });



export default mongoose.model("User", userSchema);