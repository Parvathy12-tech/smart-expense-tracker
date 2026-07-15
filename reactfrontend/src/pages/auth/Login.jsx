import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      // 1) login and get JWT tokens
      const res = await axios.post("http://127.0.0.1:8000/api/token/", {
        username: formData.username,
        password: formData.password,
      });

      const { access, refresh } = res.data;

      // 2) store tokens first
      localStorage.setItem("token", access);
      localStorage.setItem("refresh", refresh);

      // 3) fetch logged-in user details + role
      const userRes = await axios.get("http://127.0.0.1:8000/api/me/", {
        headers: {
          Authorization: `Bearer ${access}`,
        },
      });

      const role = userRes.data.role;

      // 4) store role
      localStorage.setItem("role", role);

      // 5) redirect
      if (role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    }  catch (err) {
  console.error("FULL LOGIN ERROR:", err.response?.data);
  setError(
    err.response?.data?.detail || "Invalid username or password"
  );
} finally {
  setLoading(false);
}
  };

  return (
    <div className="container-fluid vh-100 d-flex justify-content-center align-items-center bg-light">
      <div className="card shadow p-4" style={{ width: "400px" }}>
        <div className="text-center mb-4">
          <h2 className="text-primary">Smart Expense Tracker</h2>
          <p className="text-muted">Login to your account</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              type="text"
              name="username"
              className="form-control"
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <div className="d-grid">
            <button className="btn btn-primary" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>
        </form>

        <div className="text-center mt-3">
          <small>
            Don't have an account? <a href="/register">Register</a>
          </small>
        </div>
      </div>
    </div>
  );
}

export default Login;