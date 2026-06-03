import { Router } from "express";
import { register, login, getMe, getAllUsers, updateUserRole, deleteUserAccount, updateWeeklyGoal, addFocusSession } from "../controllers/authController.js";
import { AUth } from "../middleware/auth.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", AUth, getMe);
router.put("/me/goal", AUth, updateWeeklyGoal);
router.post("/me/focus", AUth, addFocusSession);


router.get("/users", AUth, getAllUsers);
router.put("/users/:id/role", AUth, updateUserRole);
router.delete("/users/:id", AUth, deleteUserAccount);

export default router;