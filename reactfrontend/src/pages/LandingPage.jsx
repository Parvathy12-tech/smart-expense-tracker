import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import "./LandingPage.css";

function LandingPage() {
  const navigate = useNavigate();

  // ✅ Auto redirect if already logged in
  useEffect(() => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (token && window.location.pathname === "/") {
    if (role === "admin") {
      navigate("/admin");
    } else {
      navigate("/dashboard");
    }
  }
}, [navigate]);

  // USER click
  const handleUser = () => {
    localStorage.setItem("role", "user");
    navigate("/login");
  };

  // ADMIN click
  const handleAdmin = () => {
    localStorage.setItem("role", "admin");
    navigate("/login");
  };

  return (
    <div className="lp-container">

      {/* Background Glow */}
      <div className="lp-bg"></div>

      {/* Main Content */}
      <div className="lp-content">

        <h1 className="lp-title">💰 Smart Expense Tracker</h1>
        <p className="lp-subtitle">
          Manage. Track. Analyze. Grow your money smarter with AI insights.
        </p>

        <div className="lp-cards">

          {/* USER */}
          <div className="lp-card user" onClick={handleUser}>
            <div className="icon">👤</div>
            <h3>User Portal</h3>
            <p>Track income, expenses & savings</p>
            <button>Enter as User</button>
          </div>

          {/* ADMIN */}
          <div className="lp-card admin" onClick={handleAdmin}>
            <div className="icon">🛠</div>
            <h3>Admin Panel</h3>
            <p>Manage users & system analytics</p>
            <button>Enter as Admin</button>
          </div>

        </div>

      </div>
    </div>
  );
}

export default LandingPage;