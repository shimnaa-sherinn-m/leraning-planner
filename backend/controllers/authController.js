import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userModel.js";


export async function register(req, res) {
  try {
    const { name, email, password, role } = req.body;
    const cleanEmail = email ? email.toLowerCase().trim() : "";

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).send("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: cleanEmail,
      password: hashedPassword,   // ✅ MUST
      role: role || "user"
    });

    res.send({ msg: "Registered" });

  } catch (err) {
    res.status(500).send(err.message);
  }
}


export async function login(req, res) {
  try {
    const { email, password } = req.body;
    const cleanEmail = email ? email.toLowerCase().trim() : "";

    const user = await User.findOne({ email: cleanEmail });
    console.log("USER:", user);

    if (!user) {
      return res.status(400).send("User not found");
    }

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("MATCH:", isMatch);

    if (!isMatch) {
      return res.status(400).send("Wrong password");
    }

   const token = jwt.sign(
  {
    id: user._id,
    role: user.role
  },
  process.env.JWT_KEY
);

    res.send({ msg: "Login success", token });

  } catch (err) {
    res.status(500).send(err.message);
  }
}

export async function getMe(req, res) {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).send("User not found");
    }
    res.json(user);
  } catch (err) {
    res.status(500).send(err.message);
  }
}


export async function updateWeeklyGoal(req, res) {
  try {
    const { weeklyGoal } = req.body;
    const user = await User.findByIdAndUpdate(req.user.id, { weeklyGoal }, { new: true }).select("-password");
    if (!user) {
      return res.status(404).send("User not found");
    }
    res.json(user);
  } catch (err) {
    res.status(500).send(err.message);
  }
}


export async function addFocusSession(req, res) {
  try {
    const { duration } = req.body; // duration in minutes
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { focusSessions: { date: new Date(), duration } } },
      { new: true }
    ).select("-password");
    
    if (!user) {
      return res.status(404).send("User not found");
    }
    res.json(user);
  } catch (err) {
    res.status(500).send(err.message);
  }
}


export async function getAllUsers(req, res) {
  try {
    if (req.user.role !== "admin") return res.status(403).send("Admin only");
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (err) {
    res.status(500).send(err.message);
  }
}

export async function updateUserRole(req, res) {
  try {
    if (req.user.role !== "admin") return res.status(403).send("Admin only");
    
    const { id } = req.params;
    const { role } = req.body;

    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select("-password");
    if (!user) return res.status(404).send("User not found");
    
    res.status(200).json(user);
  } catch (err) {
    res.status(500).send(err.message);
  }
}


export async function deleteUserAccount(req, res) {
  try {
    if (req.user.role !== "admin") return res.status(403).send("Admin only");

    const { id } = req.params;
    await User.findByIdAndDelete(id);
    
   
    
    res.status(200).send({ msg: "User deleted" });
  } catch (err) {
    res.status(500).send(err.message);
  }
}