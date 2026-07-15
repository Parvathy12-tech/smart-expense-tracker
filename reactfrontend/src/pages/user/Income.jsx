import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import DashboardCard from "../../components/DashboardCard";

function Income() {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    thisMonthIncome: 0,
    sourceCount: 0,
  });

  const [categories, setCategories] = useState([]);
  const [incomeList, setIncomeList] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [newCategory, setNewCategory] = useState("");

  const [formData, setFormData] = useState({
    source: "",
    amount: "",
    date: "",
    category: "",
  });

  const getAuthHeader = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const formatCurrency = (value) => {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-GB");
  };

  const calculateSummary = (incomes) => {
    const totalIncome = incomes.reduce(
      (sum, item) => sum + Number(item.amount),
      0
    );

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const thisMonthIncome = incomes
      .filter((item) => {
        const incomeDate = new Date(item.date);
        return (
          incomeDate.getMonth() === currentMonth &&
          incomeDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const uniqueSources = new Set(
      incomes.map((item) => item.source?.trim()).filter(Boolean)
    );

    setSummary({
      totalIncome,
      thisMonthIncome,
      sourceCount: uniqueSources.size,
    });
  };

  const fetchIncomeData = async () => {
    try {
      setPageLoading(true);
      setError("");

      const [categoryRes, incomeRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/api/categories/", getAuthHeader()),
        axios.get("http://127.0.0.1:8000/api/income/", getAuthHeader()),
      ]);

      // only income categories
      const incomeCategories = categoryRes.data.filter(
        (item) => item.type?.toLowerCase() === "income"
      );

      setCategories(incomeCategories);

      const incomes = incomeRes.data;
      console.log("Income response:", incomes);
      setIncomeList(incomes);
      calculateSummary(incomes);
    } catch (err) {
      console.error("Income page error:", err);
      console.error("Response:", err.response?.data);
      console.error("Status:", err.response?.status);

      if (err.response?.status === 401) {
        setError("Session expired. Please login again.");
      } else {
        setError("Failed to load income data");
      }
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomeData();
  }, []);

  const resetForm = () => {
    setFormData({
      source: "",
      amount: "",
      date: "",
      category: "",
    });
    setEditingId(null);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) {
      alert("Enter category name");
      return;
    }

    try {
      setCategoryLoading(true);

      await axios.post(
        "http://127.0.0.1:8000/api/categories/",
        {
          name: newCategory,
          type: "income",
        },
        getAuthHeader()
      );

      alert("Category added successfully");
      setNewCategory("");

      await fetchIncomeData();
    } catch (err) {
      console.error("Add category error:", err);
      console.error("Response:", err.response?.data);
      alert("Failed to add category");
    } finally {
      setCategoryLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.source || !formData.amount || !formData.date || !formData.category) {
      alert("Please fill all fields");
      return;
    }

    try {
      setFormLoading(true);
      

      const payload = {
        source: formData.source,
        amount: formData.amount,
        date: formData.date,
        category: formData.category,
      };
      console.log("Submitting income payload:", payload);

      if (editingId) {
        await axios.put(
          `http://127.0.0.1:8000/api/income/${editingId}/`,
          payload,
          getAuthHeader()
        );
        alert("Income updated successfully");
      } else {
        await axios.post(
          "http://127.0.0.1:8000/api/income/",
          payload,
          getAuthHeader()
        );
        alert("Income added successfully");
      }

      resetForm();
      await fetchIncomeData();
    } catch (err) {
      console.error("Income save error:", err);
      console.error("Response:", err.response?.data);
      alert("Failed to save income");
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormData({
      source: item.source || "",
      amount: item.amount || "",
      date: item.date || "",
      category: item.category || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this income?");
    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/income/${id}/`,
        getAuthHeader()
      );

      alert("Income deleted successfully");
      await fetchIncomeData();
    } catch (err) {
      console.error("Delete income error:", err);
      console.error("Response:", err.response?.data);
      alert("Failed to delete income");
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
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2>Income Management</h2>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {/* Summary Cards */}
            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <DashboardCard
                  title="Total Income"
                  amount={pageLoading ? "Loading..." : formatCurrency(summary.totalIncome)}
                  color="text-success"
                />
              </div>

              <div className="col-md-4">
                <DashboardCard
                  title="This Month"
                  amount={pageLoading ? "Loading..." : formatCurrency(summary.thisMonthIncome)}
                  color="text-primary"
                />
              </div>

              <div className="col-md-4">
                <DashboardCard
                  title="Income Sources"
                  amount={pageLoading ? "Loading..." : summary.sourceCount}
                  color="text-warning"
                />
              </div>
            </div>

            {/* Income Form */}
            <div className="card shadow mb-4">
              <div className="card-header">
                <h5>{editingId ? "Edit Income" : "Add New Income"}</h5>
              </div>

              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="row">
                    {/* Category */}
                    <div className="col-md-4 mb-3">
                      <label className="form-label">Category</label>
                      <select
                        className="form-select mb-2"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                      >
                        <option value="">
                          {pageLoading ? "Loading categories..." : "Select Category"}
                        </option>

                        {categories.length > 0 ? (
                          categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))
                        ) : (
                          !pageLoading && (
                            <option disabled>No income categories found</option>
                          )
                        )}
                      </select>

                      <div className="d-flex gap-2">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="New category"
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn-outline-primary"
                          onClick={handleAddCategory}
                          disabled={categoryLoading}
                        >
                          {categoryLoading ? "Adding..." : "Add"}
                        </button>
                      </div>
                    </div>

                    {/* Source */}
                    <div className="col-md-2 mb-3">
                      <label className="form-label">Source</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Salary / Freelance"
                        name="source"
                        value={formData.source}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    {/* Amount */}
                    <div className="col-md-2 mb-3">
                      <label className="form-label">Amount</label>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="₹0"
                        name="amount"
                        value={formData.amount}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    {/* Date */}
                    <div className="col-md-2 mb-3">
                      <label className="form-label">Date</label>
                      <input
                        type="date"
                        className="form-control"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    {/* Save Button */}
                    <div className="col-md-2 d-flex align-items-end mb-3">
                      <button
                        type="submit"
                        className={`btn w-100 ${editingId ? "btn-warning" : "btn-success"}`}
                        disabled={formLoading}
                      >
                        {formLoading
                          ? editingId
                            ? "Updating..."
                            : "Saving..."
                          : editingId
                          ? "Update"
                          : "Save"}
                      </button>
                    </div>
                  </div>

                  {editingId && (
                    <div className="mt-2">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={resetForm}
                      >
                        Cancel Edit
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>

            {/* Income Table */}
            <div className="card shadow">
              <div className="card-header">
                <h5>Income History</h5>
              </div>

              <div className="card-body">
                <table className="table table-hover">
                  <thead className="table-dark">
                    <tr>
                      <th>Date</th>
                      <th>Category</th>
                      <th>Source</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {pageLoading ? (
                      <tr>
                        <td colSpan="6" className="text-center">
                          Loading income data...
                        </td>
                      </tr>
                    ) : incomeList.length > 0 ? (
                      incomeList.map((item) => (
                        <tr key={item.id}>
                          <td>{formatDate(item.date)}</td>
                          <td>{item.category_name || "-"}</td>
                          <td>{item.source || "-"}</td>
                          <td className="text-success fw-bold">
                            {formatCurrency(item.amount)}
                          </td>
                          <td>
                            <span className="badge bg-success">Received</span>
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
                          No income records found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Income;