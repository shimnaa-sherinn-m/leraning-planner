
import jwt from "jsonwebtoken";

export function AUth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).send("No token");
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_KEY);

    console.log("DECODED:", decoded);

    req.user = decoded; // contains id + role

    next();
  } catch (err) {
    console.log("JWT ERROR:", err.message);
    return res.status(401).send("INVALID TOKEN");
  }
}


export function isAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).send("Access denied: Admin only");
  }
  next();
}