import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import { useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [preview, setPreview] = useState("");
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    role: "",
    full_name: "",
    phone: "",
    occupation: "",
    monthly_income: "",
    currency: "INR",
    profile_photo: null,
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get("http://127.0.0.1:8000/api/profile/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = res.data;

      setFormData({
        username: data.username || "",
        email: data.email || "",
        role: data.role || "",
        full_name: data.full_name || "",
        phone: data.phone || "",
        occupation: data.occupation || "",
        monthly_income: data.monthly_income || "",
        currency: data.currency || "INR",
        profile_photo: null,
      });

      setPreview(data.profile_photo || "");
    } catch (err) {
      console.error("Profile fetch error:", err);
      console.error("Response:", err.response?.data);

      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      } else {
        setError("Failed to load profile");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "profile_photo") {
      const file = files[0];
      setFormData((prev) => ({
        ...prev,
        profile_photo: file,
      }));

      if (file) {
        setPreview(URL.createObjectURL(file));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleUpdateProfile = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = new FormData();
      payload.append("email", formData.email);
      payload.append("full_name", formData.full_name);
      payload.append("phone", formData.phone);
      payload.append("occupation", formData.occupation);
      payload.append("monthly_income", formData.monthly_income || 0);
      payload.append("currency", formData.currency);

      if (formData.profile_photo) {
        payload.append("profile_photo", formData.profile_photo);
      }

      await axios.put("http://127.0.0.1:8000/api/profile/", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess("Profile updated successfully");
      fetchProfile();
    } catch (err) {
      console.error("Profile update error:", err);
      console.error("Response:", err.response?.data);

      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      } else {
        setError("Failed to update profile");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-md-2 p-0">
          <Sidebar />
        </div>

        <div className="col-md-10 p-0">
          <Navbar />

          <div className="container mt-4">
            <div className="mb-4">
              <h2 className="fw-bold">My Profile</h2>
              <p className="text-muted mb-0">
                Manage your personal information and account settings
              </p>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {loading ? (
              <div className="card shadow">
                <div className="card-body text-center py-5">
                  Loading profile...
                </div>
              </div>
            ) : (
              <div className="row">
                {/* Left Profile Card */}
                <div className="col-lg-4 mb-4">
                  <div className="card shadow border-0 h-100">
                    <div className="card-body text-center p-4">
                      <img
                        src={
                          preview ||
                          "https://via.placeholder.com/150?text=Profile"
                        }
                        alt="Profile"
                        className="rounded-circle border shadow-sm mb-3"
                        width="150"
                        height="150"
                        style={{ objectFit: "cover" }}
                      />

                      <h4 className="fw-bold mb-1">
                        {formData.full_name || formData.username || "User"}
                      </h4>

                      <p className="text-muted mb-2">{formData.email}</p>

                      <span className="badge bg-primary text-uppercase px-3 py-2">
                        {formData.role || "user"}
                      </span>

                      <div className="mt-4 text-start">
                        <div className="mb-3">
                          <label className="form-label fw-semibold">
                            Change Photo
                          </label>
                          <input
                            type="file"
                            className="form-control"
                            name="profile_photo"
                            accept="image/*"
                            onChange={handleChange}
                          />
                        </div>

                        <div className="bg-light rounded p-3">
                          <p className="mb-2">
                            <strong>Username:</strong> {formData.username || "-"}
                          </p>
                          <p className="mb-2">
                            <strong>Phone:</strong> {formData.phone || "-"}
                          </p>
                          <p className="mb-2">
                            <strong>Occupation:</strong>{" "}
                            {formData.occupation || "-"}
                          </p>
                          <p className="mb-0">
                            <strong>Monthly Income:</strong>{" "}
                            {formData.monthly_income
                              ? `${formData.currency} ${Number(
                                  formData.monthly_income
                                ).toLocaleString("en-IN")}`
                              : "-"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Form Card */}
                <div className="col-lg-8">
                  <div className="card shadow border-0">
                    <div className="card-header bg-white py-3">
                      <h5 className="mb-0 fw-bold">Personal Information</h5>
                    </div>

                    <div className="card-body p-4">
                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label">Username</label>
                          <input
                            type="text"
                            className="form-control"
                            value={formData.username}
                            disabled
                          />
                          <small className="text-muted">
                            Username comes from registration and is read-only.
                          </small>
                        </div>

                        <div className="col-md-6 mb-3">
                          <label className="form-label">Email</label>
                          <input
                            type="email"
                            className="form-control"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label className="form-label">Full Name</label>
                          <input
                            type="text"
                            className="form-control"
                            name="full_name"
                            value={formData.full_name}
                            onChange={handleChange}
                            placeholder="Enter your full name"
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label className="form-label">Phone Number</label>
                          <input
                            type="text"
                            className="form-control"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="+91 XXXXX XXXXX"
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label className="form-label">Occupation</label>
                          <input
                            type="text"
                            className="form-control"
                            name="occupation"
                            value={formData.occupation}
                            onChange={handleChange}
                            placeholder="e.g. Software Developer"
                          />
                        </div>

                        <div className="col-md-3 mb-3">
                          <label className="form-label">Monthly Income</label>
                          <input
                            type="number"
                            className="form-control"
                            name="monthly_income"
                            value={formData.monthly_income}
                            onChange={handleChange}
                            placeholder="40000"
                          />
                        </div>

                        <div className="col-md-3 mb-3">
                          <label className="form-label">Currency</label>
                          <select
                            className="form-select"
                            name="currency"
                            value={formData.currency}
                            onChange={handleChange}
                          >
                            <option value="INR">INR</option>
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                          </select>
                        </div>
                      </div>

                      <hr className="my-4" />

                      <div className="d-flex flex-wrap justify-content-between gap-2">
                        <button
                          className="btn btn-warning"
                          onClick={() => navigate("/update-password")}
                        >
                          Change Password
                        </button>

                        <div>
                          <button
                            className="btn btn-secondary me-2"
                            onClick={fetchProfile}
                            type="button"
                          >
                            Reset
                          </button>

                          <button
                            className="btn btn-primary"
                            onClick={handleUpdateProfile}
                            disabled={saving}
                          >
                            {saving ? "Updating..." : "Update Profile"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;