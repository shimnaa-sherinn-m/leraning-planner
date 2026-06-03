
import { Router } from "express";
import {
  addCourse,
  getCourses,
  updateCourse,
  deleteCourse,
  getCourseById,
  addNote,
  editNote,
  deleteNote,
  addResource,
  editResource,
  deleteResource,
  generateStudyPlan,
  toggleMilestone,
  deleteMilestone,
  addCustomMilestone
} from "../controllers/courseController.js";

import { AUth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router.post("/addcourse", AUth, upload.single('image'), addCourse);
router.get("/getcourses", AUth, getCourses);
router.get("/getcourse/:id", AUth, getCourseById);
router.put("/updatecourse/:id", AUth, upload.single('image'), updateCourse);
router.delete("/delete/:id", AUth, deleteCourse);

// Notes Routes
router.post("/:id/notes", AUth, addNote);
router.put("/:id/notes/:noteId", AUth, editNote);
router.delete("/:id/notes/:noteId", AUth, deleteNote);

// Resources Routes
router.post("/:id/resources", AUth, addResource);
router.put("/:id/resources/:resourceId", AUth, editResource);
router.delete("/:id/resources/:resourceId", AUth, deleteResource);

// Study Plan Routes
router.post("/:id/study-plan", AUth, generateStudyPlan);
router.post("/:id/study-plan/custom", AUth, addCustomMilestone);
router.put("/:id/study-plan/:milestoneId", AUth, toggleMilestone);
router.delete("/:id/study-plan/:milestoneId", AUth, deleteMilestone);

export default router;