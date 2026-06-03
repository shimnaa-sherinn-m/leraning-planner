import express from "express";
import {
  createTask,
  getTasksByCourse,
  updateTask,
  deleteTask,
  logTimeSpent,
  getAllUserTasks
} from "../controllers/taskController.js";

import { AUth } from "../middleware/auth.js"; // make sure name is correct

const router = express.Router();


router.post("/create", AUth, createTask);


router.get("/course/:courseId", AUth, getTasksByCourse);


router.get("/user/all", AUth, getAllUserTasks);


router.put("/:id", AUth, updateTask);


router.put("/:id/time", AUth, logTimeSpent);


router.delete("/:id", AUth, deleteTask);

export default router;