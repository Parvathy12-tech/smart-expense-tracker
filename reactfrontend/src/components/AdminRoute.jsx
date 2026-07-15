import { Navigate } from "react-router-dom";

function AdminRoute({ children }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // login illenkil login page ilek
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // admin allenkil user dashboard ilek
  if (role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default AdminRoute;