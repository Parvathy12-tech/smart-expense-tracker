import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // login illenkil login page ilek
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // admin user pages open cheyyaruth
  if (role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

export default ProtectedRoute;