
import Course from "../models/courseModel.js";


export async function addCourse(req, res) {
  let { title, description, progress, dueDate, thumbnail } = req.body;

  if (req.file) {
    thumbnail = "http://localhost:5000/uploads/" + req.file.filename;
  }

  try {
    const course = await Course.create({
      title,
      description,
      progress,
      dueDate: dueDate || null,
      thumbnail: thumbnail || "https://via.placeholder.com/400x200",
      userId: req.user.id
      
    });

    res.status(200).send({ msg: "Course Added", course });

  } catch (error) {
    res.status(500).send({ msg: "Error adding course" });
  }
}


export const getCourses = async (req, res) => {
  try {
    let courses;

    if (req.user.role === "admin") {
      courses = await Course.find();
    } else {
      courses = await Course.find({ userId: req.user.id });
    }

    res.status(200).send(courses);

  } catch (err) {
    res.status(500).send(err.message);
  }
};


export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).send("Course not found");
    }

    res.status(200).send(course);

  } catch (err) {
    res.status(500).send(err.message);
  }
};


export async function updateCourse(req, res) {
  const { id } = req.params;
  let { title, description, progress, dueDate, thumbnail } = req.body;

  try {
    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).send("Course not found");
    }

    if (!course.userId) {
      return res.status(403).send("Invalid course ownership");
    }

    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send({ msg: "Not allowed" });
    }

    if (req.file) {
      thumbnail = "http://localhost:5000/uploads/" + req.file.filename;
    }

    course.title = title ?? course.title;
    course.description = description ?? course.description;
    course.progress = progress ?? course.progress;
    
    if (dueDate !== undefined) {
      course.dueDate = dueDate;
    }
    if (thumbnail !== undefined) {
      course.thumbnail = thumbnail;
    }

    await course.save();

    res.status(200).send({ msg: "Updated successfully", course });

  } catch (error) {
    console.log(error);
    return res.status(500).send(error.message);
  }
}


export async function deleteCourse(req, res) {
  const { id } = req.params;

  try {
    const course = await Course.findById(id);

    if (!course) {
      return res.status(404).send("Course not found");
    }

    if (
      course.userId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).send("Not allowed");
    }

    await Course.findByIdAndDelete(id);

    res.status(200).send({ msg: "Deleted successfully" });

  } catch (error) {
    res.status(500).send("Error deleting course");
  }
}


export async function addNote(req, res) {
  const { id } = req.params;
  const { text } = req.body;

  try {
    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found");
    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("Not allowed");
    }

    course.notes.push({ text });
    await course.save();

    res.status(200).send({ msg: "Note added", course });
  } catch (error) {
    res.status(500).send("Error adding note");
  }
}


export async function addResource(req, res) {
  const { id } = req.params;
  const { title, url } = req.body;

  try {
    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found");
    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("Not allowed");
    }

    course.resources.push({ title, url });
    await course.save();

    res.status(200).send({ msg: "Resource added", course });
  } catch (error) {
    res.status(500).send("Error adding resource");
  }
}


export async function generateStudyPlan(req, res) {
  const { id } = req.params;

  try {
    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found");
    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("Not allowed");
    }

    if (!course.dueDate) {
      return res.status(400).send("Course needs a due date to generate a study plan.");
    }

    const now = new Date();
    const due = new Date(course.dueDate);
    
    if (due <= now) {
       return res.status(400).send("Due date has already passed!");
    }

    const daysLeft = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
    const progressLeft = 100 - (course.progress || 0);

    let plan = [];
    if (progressLeft > 0) {
      const tasksPerMilestone = 4; // Arbitrary breakdown
      const daysPerTask = Math.max(1, Math.floor(daysLeft / tasksPerMilestone));

      for (let i = 1; i <= tasksPerMilestone; i++) {
        let taskDate = new Date(now);
        taskDate.setDate(now.getDate() + (i * daysPerTask));
        
        
        if (taskDate > due) taskDate = new Date(due);

        plan.push({
          date: taskDate,
          task: `Complete milestone ${i} (approx ${Math.round(progressLeft / tasksPerMilestone)}% more)`
        });
      }
    }

    course.studyPlan = plan;
    await course.save();

    res.status(200).send({ msg: "Study plan generated", course });
  } catch (error) {
    res.status(500).send("Error generating plan");
  }
}


export async function deleteNote(req, res) {
  const { id, noteId } = req.params;
  try {
    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found");
    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("Not allowed");
    }

    course.notes = course.notes.filter(note => note._id.toString() !== noteId);
    await course.save();

    res.status(200).send({ msg: "Note deleted", course });
  } catch (error) {
    res.status(500).send("Error deleting note");
  }
}


export async function editNote(req, res) {
  const { id, noteId } = req.params;
  const { text } = req.body;
  try {
    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found");
    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("Not allowed");
    }

    const note = course.notes.id(noteId);
    if (!note) return res.status(404).send("Note not found");
    note.text = text;
    await course.save();

    res.status(200).send({ msg: "Note updated", course });
  } catch (error) {
    res.status(500).send("Error updating note");
  }
}

export async function deleteResource(req, res) {
  const { id, resourceId } = req.params;
  try {
    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found");
    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("Not allowed");
    }

    course.resources = course.resources.filter(r => r._id.toString() !== resourceId);
    await course.save();

    res.status(200).send({ msg: "Resource deleted", course });
  } catch (error) {
    res.status(500).send("Error deleting resource");
  }
}


export async function editResource(req, res) {
  const { id, resourceId } = req.params;
  const { title, url } = req.body;
  try {
    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found");
    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("Not allowed");
    }

    const resource = course.resources.id(resourceId);
    if (!resource) return res.status(404).send("Resource not found");
    if (title) resource.title = title;
    if (url) resource.url = url;
    await course.save();

    res.status(200).send({ msg: "Resource updated", course });
  } catch (error) {
    res.status(500).send("Error updating resource");
  }
}


export async function toggleMilestone(req, res) {
  const { id, milestoneId } = req.params;
  try {
    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found");
    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("Not allowed");
    }

    const milestone = course.studyPlan.id(milestoneId);
    if (!milestone) return res.status(404).send("Milestone not found");
    milestone.completed = !milestone.completed;
    await course.save();

    res.status(200).send({ msg: "Milestone toggled", course });
  } catch (error) {
    res.status(500).send("Error toggling milestone");
  }
}


export async function deleteMilestone(req, res) {
  const { id, milestoneId } = req.params;
  try {
    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found");
    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("Not allowed");
    }

    course.studyPlan = course.studyPlan.filter(m => m._id.toString() !== milestoneId);
    await course.save();

    res.status(200).send({ msg: "Milestone deleted", course });
  } catch (error) {
    res.status(500).send("Error deleting milestone");
  }
}


export async function addCustomMilestone(req, res) {
  const { id } = req.params;
  const { task, date } = req.body;
  try {
    const course = await Course.findById(id);
    if (!course) return res.status(404).send("Course not found");
    if (course.userId.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).send("Not allowed");
    }

    course.studyPlan.push({ task, date: date || new Date(), completed: false });
    await course.save();

    res.status(200).send({ msg: "Milestone added", course });
  } catch (error) {
    res.status(500).send("Error adding milestone");
  }
}