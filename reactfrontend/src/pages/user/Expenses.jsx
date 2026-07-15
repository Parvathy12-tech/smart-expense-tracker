
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import DashboardCard from "../../components/DashboardCard";

function Expenses() {
  const navigate = useNavigate();

  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);

  const [filters, setFilters] = useState({
    search: "",
    category: "",
    date: "",
  });

  const [summary, setSummary] = useState({
    totalExpense: 0,
    thisMonthExpense: 0,
    totalTransactions: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchExpenseData();
  }, []);

  const fetchExpenseData = async () => {
    try {
      setLoading(true);
      setError("");

      const [expenseRes, categoryRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/api/expenses/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        axios.get("http://127.0.0.1:8000/api/categories/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const expenseData = expenseRes.data || [];

      const expenseCategories = (categoryRes.data || []).filter(
        (item) => item.type?.toLowerCase().trim() === "expense"
      );

      setExpenses(expenseData);
      setCategories(expenseCategories);
      calculateSummary(expenseData);
    } catch (err) {
      console.error("Expense fetch error:", err);
      console.error("Response:", err.response?.data);
      setError(err.response?.data?.detail || "Failed to load expenses");
    } finally {
      setLoading(false);
    }
  };

  const calculateSummary = (expenseData) => {
    const totalExpense = expenseData.reduce(
      (sum, item) => sum + Number(item.amount),
      0
    );

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const thisMonthExpense = expenseData
      .filter((item) => {
        const d = new Date(item.date);
        return (
          d.getMonth() === currentMonth && d.getFullYear() === currentYear
        );
      })
      .reduce((sum, item) => sum + Number(item.amount), 0);

    setSummary({
      totalExpense,
      thisMonthExpense,
      totalTransactions: expenseData.length,
    });
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      category: "",
      date: "",
    });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this expense?"
    );
    if (!confirmDelete) return;

    try {
      await axios.delete(`http://127.0.0.1:8000/api/expenses/${id}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchExpenseData();
    } catch (err) {
      console.error("Delete expense error:", err);
      alert("Failed to delete expense");
    }
  };

  const handleEdit = (item) => {
    navigate("/add-expense", { state: { expense: item } });
  };

  const handleViewReceipt = (receiptUrl) => {
    if (!receiptUrl) {
      alert("No receipt uploaded for this expense");
      return;
    }

    const fullUrl = receiptUrl.startsWith("http")
      ? receiptUrl
      : `http://127.0.0.1:8000${receiptUrl}`;

    window.open(fullUrl, "_blank");
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter((item) => {
      const searchText =
        item.description || item.title || item.note || "";

      const matchesSearch = searchText
        .toLowerCase()
        .includes(filters.search.toLowerCase());

      const matchesCategory = filters.category
        ? String(item.category) === String(filters.category)
        : true;

      const matchesDate = filters.date ? item.date === filters.date : true;

      return matchesSearch && matchesCategory && matchesDate;
    });
  }, [expenses, filters]);

  const formatCurrency = (value) => {
    return `₹${Number(value).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-GB");
  };

  const getDescription = (item) => {
    return item.description || item.title || item.note || "-";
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

            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold">Expense Management</h2>
                <p className="text-muted mb-0">
                  Manage and track your daily expenses
                </p>
              </div>

              <button
                className="btn btn-danger"
                onClick={() => navigate("/add-expense")}
              >
                + Add Expense
              </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <DashboardCard
                  title="Total Expenses"
                  amount={
                    loading ? "Loading..." : formatCurrency(summary.totalExpense)
                  }
                  color="text-danger"
                />
              </div>

              <div className="col-md-4">
                <DashboardCard
                  title="This Month"
                  amount={
                    loading
                      ? "Loading..."
                      : formatCurrency(summary.thisMonthExpense)
                  }
                  color="text-primary"
                />
              </div>

              <div className="col-md-4">
                <DashboardCard
                  title="Transactions"
                  amount={loading ? "Loading..." : summary.totalTransactions}
                  color="text-success"
                />
              </div>
            </div>

            <div className="card shadow mb-4">
              <div className="card-body">
                <div className="row">

                  <div className="col-md-5 mb-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Search expenses..."
                      name="search"
                      value={filters.search}
                      onChange={handleFilterChange}
                    />
                  </div>

                  <div className="col-md-3 mb-3">
                    <select
                      className="form-select"
                      name="category"
                      value={filters.category}
                      onChange={handleFilterChange}
                    >
                      <option value="">All Categories</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-2 mb-3">
                    <input
                      type="date"
                      className="form-control"
                      name="date"
                      value={filters.date}
                      onChange={handleFilterChange}
                    />
                  </div>

                  <div className="col-md-2 mb-3">
                    <button
                      className="btn btn-primary w-100"
                      onClick={clearFilters}
                    >
                      Clear
                    </button>
                  </div>

                </div>
              </div>
            </div>

            <div className="card shadow">
              <div className="card-header">
                <h5 className="mb-0">Expense History</h5>
              </div>

              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-dark">
                      <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Category</th>
                        <th>Amount</th>
                        <th>Receipt</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="6" className="text-center">
                            Loading expenses...
                          </td>
                        </tr>
                      ) : filteredExpenses.length > 0 ? (
                        filteredExpenses.map((item) => (
                          <tr key={item.id}>
                            <td>{formatDate(item.date)}</td>

                            <td>{getDescription(item)}</td>

                            <td>
                              <span className="badge bg-warning text-dark">
                                {item.category_name || "Category"}
                              </span>
                            </td>

                            <td className="text-danger fw-bold">
                              {formatCurrency(item.amount)}
                            </td>

                            <td>
                              {item.receipt ? (
                                <button
                                  className="btn btn-outline-secondary btn-sm"
                                  onClick={() => handleViewReceipt(item.receipt)}
                                >
                                  View
                                </button>
                              ) : (
                                "-"
                              )}
                            </td>

                            <td>
                              <button
                                className="btn btn-warning btn-sm me-2"
                                onClick={() => handleEdit(item)}
                              >
                                Edit
                              </button>

                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() => handleDelete(item.id)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="text-center">
                            No expenses found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <p className="text-muted mt-3 mb-0">
                  Categories loaded: {categories.length}
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

export default Expenses;