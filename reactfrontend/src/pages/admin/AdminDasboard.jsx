import { useEffect, useState } from "react";
import axios from "axios";
import DashboardCard from "../../components/DashboardCard";

function AdminDashboard() {
  const token = localStorage.getItem("token");

  const [dashboard, setDashboard] = useState({
    total_users: 0,
    total_income: 0,
    total_expense: 0,
    net_profit: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get(
        "http://127.0.0.1:8000/api/admin-dashboard/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setDashboard(res.data);
    } catch (err) {
      console.error("Dashboard Error:", err);
      console.error(err.response?.data);

      if (err.response?.status === 401) {
        setError("Session expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError("You don't have permission to access Admin Dashboard.");
      } else {
        setError("Failed to load dashboard.");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return `Rs. ${Number(value).toLocaleString("en-IN")}`;
  };

  return (
    <div className="container mt-4">

      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Admin Dashboard</h2>
          <p className="text-muted mb-0">
            Overview of the Expense Tracker System
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="row g-3">

        <div className="col-lg-3 col-md-6">
          <DashboardCard
            title="Total Users"
            amount={
              loading
                ? "Loading..."
                : dashboard.total_users
            }
            color="text-primary"
          />
        </div>

        <div className="col-lg-3 col-md-6">
          <DashboardCard
            title="Total Income"
            amount={
              loading
                ? "Loading..."
                : formatCurrency(dashboard.total_income)
            }
            color="text-success"
          />
        </div>

        <div className="col-lg-3 col-md-6">
          <DashboardCard
            title="Total Expenses"
            amount={
              loading
                ? "Loading..."
                : formatCurrency(dashboard.total_expense)
            }
            color="text-danger"
          />
        </div>

        <div className="col-lg-3 col-md-6">
          <DashboardCard
            title="Net Profit"
            amount={
              loading
                ? "Loading..."
                : formatCurrency(dashboard.net_profit)
            }
            color="text-warning"
          />
        </div>

      </div>

      {/* Information Cards */}
      <div className="row mt-4">

        <div className="col-md-6 mb-3">

          <div className="card shadow-sm h-100">

            <div className="card-header bg-primary text-white">
              System Overview
            </div>

            <div className="card-body">

              <p>
                <strong>Total Registered Users:</strong>{" "}
                {loading ? "-" : dashboard.total_users}
              </p>

              <p>
                <strong>Total Income:</strong>{" "}
                {loading
                  ? "-"
                  : formatCurrency(dashboard.total_income)}
              </p>

              <p>
                <strong>Total Expenses:</strong>{" "}
                {loading
                  ? "-"
                  : formatCurrency(dashboard.total_expense)}
              </p>

              <p className="mb-0">
                <strong>Net Profit:</strong>{" "}
                {loading
                  ? "-"
                  : formatCurrency(dashboard.net_profit)}
              </p>

            </div>

          </div>

        </div>

        <div className="col-md-6 mb-3">

          <div className="card shadow-sm h-100">

            <div className="card-header bg-success text-white">
              System Status
            </div>

            <div className="card-body">

              <p className="text-success fw-bold">
                ✔ Server Connected
              </p>

              <p>
                Database Status :
                <span className="text-success ms-2">
                  Connected
                </span>
              </p>

              <p>
                Admin Access :
                <span className="text-success ms-2">
                  Active
                </span>
              </p>

              <p className="mb-0">
                Last Updated :
                <span className="ms-2">
                  {new Date().toLocaleString()}
                </span>
              </p>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default AdminDashboard;