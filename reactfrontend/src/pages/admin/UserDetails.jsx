import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/api/admin/users/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUser(res.data);
    } catch (err) {
      console.log(err);
      alert("Failed to load user details");
    } finally {
      setLoading(false);
    }
  };

  const handleBlock = async () => {
    try {
      await axios.put(
        `http://127.0.0.1:8000/api/admin/users/${id}/block/`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchUser();
    } catch (err) {
      console.log(err);
      alert("Action failed");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/users/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("User deleted successfully");
      navigate("/admin/users");
    } catch (err) {
      console.log(err);
      alert("Delete failed");
    }
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        Loading...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mt-5 text-center">
        User not found
      </div>
    );
  }

  return (
    <div className="container mt-4">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <h2 className="fw-bold">User Details</h2>

        <button
          className="btn btn-secondary"
          onClick={() => navigate(-1)}
        >
          Back
        </button>

      </div>

      <div className="card shadow mb-4">

        <div className="card-body">

          <h3>{user.name}</h3>

          <p className="mb-2">
            <strong>Email :</strong> {user.email}
          </p>

          <p className="mb-2">
            <strong>User ID :</strong> {user.id}
          </p>

          <p className="mb-2">
            <strong>Joined :</strong>{" "}
            {new Date(user.joined_date).toLocaleDateString("en-GB")}
          </p>

          <p>
            <strong>Status :</strong>{" "}
            <span
              className={`badge ${
                user.status === "Blocked"
                  ? "bg-danger"
                  : "bg-success"
              }`}
            >
              {user.status}
            </span>
          </p>

        </div>

      </div>

      <div className="row mb-4">

        <div className="col-md-6">

          <div className="card shadow">

            <div className="card-body text-center">

              <h5>Total Income</h5>

              <h3 className="text-success">
                Rs. {Number(user.total_income).toLocaleString("en-IN")}
              </h3>

            </div>

          </div>

        </div>

        <div className="col-md-6">

          <div className="card shadow">

            <div className="card-body text-center">

              <h5>Total Expense</h5>

              <h3 className="text-danger">
                Rs. {Number(user.total_expense).toLocaleString("en-IN")}
              </h3>

            </div>

          </div>

        </div>

      </div>

      <div className="d-flex gap-2">

        <button
          className={`btn ${
            user.status === "Blocked"
              ? "btn-success"
              : "btn-warning"
          }`}
          onClick={handleBlock}
        >
          {user.status === "Blocked"
            ? "Unblock User"
            : "Block User"}
        </button>

        <button
          className="btn btn-danger"
          onClick={handleDelete}
        >
          Delete User
        </button>

      </div>

    </div>
  );
}

export default UserDetails;