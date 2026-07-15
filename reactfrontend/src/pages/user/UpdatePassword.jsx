import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";

function UpdatePassword() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validatePassword = (password) => {
    // min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
    const regex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_\-#])[A-Za-z\d@$!%*?&_\-#]{8,}$/;
    return regex.test(password);
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !formData.current_password ||
      !formData.new_password ||
      !formData.confirm_password
    ) {
      setError("Please fill all fields");
      return;
    }

    if (formData.new_password !== formData.confirm_password) {
      setError("New password and confirm password do not match");
      return;
    }

    if (!validatePassword(formData.new_password)) {
      setError(
        "Password must be at least 8 characters and include uppercase, lowercase, number and special character"
      );
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post(
        "http://127.0.0.1:8000/api/change-password/",
        {
          current_password: formData.current_password,
          new_password: formData.new_password,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSuccess(res.data.message || "Password updated successfully");

      setFormData({
        current_password: "",
        new_password: "",
        confirm_password: "",
      });

      setTimeout(() => {
        navigate("/profile");
      }, 1500);
    } catch (err) {
      console.error("Password update error:", err);
      console.error("Response:", err.response?.data);

      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      } else {
        setError(
          err.response?.data?.error ||
            err.response?.data?.detail ||
            "Failed to update password"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid">
      <div className="row">
        {/* Sidebar */}
        <div className="col-md-2 p-0">
          <Sidebar />
        </div>

        {/* Main Content */}
        <div className="col-md-10 p-0">
          <Navbar />

          <div className="container mt-4">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
              <div>
                <h2 className="fw-bold mb-1">Update Password</h2>
                <p className="text-muted mb-0">
                  Change your account password securely
                </p>
              </div>

              <button
                className="btn btn-outline-secondary"
                onClick={() => navigate("/profile")}
              >
                ← Back to Profile
              </button>
            </div>

            <div className="row justify-content-center">
              <div className="col-lg-7 col-md-9">
                <div className="card shadow border-0">
                  <div className="card-header bg-warning">
                    <h5 className="mb-0 text-dark">Change Password</h5>
                  </div>

                  <div className="card-body p-4">
                    {error && <div className="alert alert-danger">{error}</div>}
                    {success && (
                      <div className="alert alert-success">{success}</div>
                    )}

                    <form onSubmit={handleUpdatePassword}>
                      {/* Current Password */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Current Password
                        </label>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Enter current password"
                          name="current_password"
                          value={formData.current_password}
                          onChange={handleChange}
                        />
                      </div>

                      {/* New Password */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          New Password
                        </label>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Enter new password"
                          name="new_password"
                          value={formData.new_password}
                          onChange={handleChange}
                        />
                      </div>

                      {/* Confirm Password */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          className="form-control"
                          placeholder="Confirm new password"
                          name="confirm_password"
                          value={formData.confirm_password}
                          onChange={handleChange}
                        />
                      </div>

                      {/* Password Requirements */}
                      <div className="alert alert-info">
                        <strong>Password Requirements</strong>
                        <ul className="mb-0 mt-2 ps-3">
                          <li>Minimum 8 characters</li>
                          <li>At least one uppercase letter</li>
                          <li>At least one lowercase letter</li>
                          <li>At least one number</li>
                          <li>At least one special character</li>
                        </ul>
                      </div>

                      {/* Buttons */}
                      <div className="d-flex justify-content-end mt-4">
                        <button
                          type="button"
                          className="btn btn-secondary me-2"
                          onClick={() => navigate("/profile")}
                          disabled={loading}
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          className="btn btn-warning"
                          disabled={loading}
                        >
                          {loading ? "Updating..." : "Save New Password"}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                <div className="text-muted small mt-3">
                  Note: After changing your password, you will be logged out and will need to log in again with your new password.
                
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UpdatePassword;