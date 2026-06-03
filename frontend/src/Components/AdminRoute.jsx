


import { Navigate } from "react-router-dom";

function AdminRoute({ children }) {
  const token = localStorage.getItem("token");

  if (!token) return <Navigate to="/login" />;

  let decoded;
  try {
    const base64Url = token.split(".")[1];
    let base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const pad = base64.length % 4;
    if (pad === 2) base64 += "==";
    else if (pad === 3) base64 += "=";
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    decoded = JSON.parse(jsonPayload);
  } catch (e) {
    // If decoding fails, token is invalid, redirect to login
    localStorage.removeItem("token");
    return <Navigate to="/login" />;
  }

  return decoded.role === "admin"
    ? children
    : <Navigate to="/dashboard" />;
}

export default AdminRoute;