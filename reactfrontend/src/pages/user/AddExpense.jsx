
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";

function AddExpense() {
  const navigate = useNavigate();
  const location = useLocation();

  const editExpense = location.state?.expense || null;
  const isEditMode = !!editExpense;

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    date: "",
    category: "",
    notes: "",
    receipt: null,
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (editExpense) {
      setFormData({
        description: editExpense.title || "",
        amount: editExpense.amount || "",
        date: editExpense.date || "",
        category: editExpense.category || "",
        notes: editExpense.description || "",
        receipt: null,
      });
    }
  }, [editExpense]);

  const fetchCategories = async () => {
    try {
      setPageLoading(true);
      setError("");

      const res = await axios.get("http://127.0.0.1:8000/api/categories/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const expenseCategories = (res.data || []).filter(
        (item) => item.type?.toLowerCase().trim() === "expense"
      );

      setCategories(expenseCategories);
    } catch (err) {
      console.error("Category fetch error:", err);
      console.error("Response:", err.response?.data);

      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      } else {
        setError("Failed to load categories");
      }
    } finally {
      setPageLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "receipt") {
      setFormData({
        ...formData,
        receipt: files[0],
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleAddCategory = async () => {
    const categoryName = prompt("Enter new expense category name:");

    if (!categoryName || !categoryName.trim()) return;

    try {
      const payload = {
        name: categoryName.trim(),
        type: "expense",
      };

      const res = await axios.post(
        "http://127.0.0.1:8000/api/categories/",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Category added successfully");

      // refresh category list
      await fetchCategories();

      // auto select newly added category
      if (res.data?.id) {
        setFormData((prev) => ({
          ...prev,
          category: res.data.id,
        }));
      }
    } catch (err) {
      console.error("Add category error:", err);
      console.error("Response:", err.response?.data);

      if (err.response?.status === 401) {
        localStorage.clear();
        alert("Session expired. Please login again.");
        navigate("/login");
      } else {
        alert("Failed to add category");
      }
    }
  };

  const handleSaveExpense = async () => {
    if (!formData.description || !formData.amount || !formData.date || !formData.category) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload = new FormData();
      payload.append("title", formData.description);
      payload.append("description", formData.notes);
      payload.append("amount", formData.amount);
      payload.append("date", formData.date);
      payload.append("category", formData.category);

      if (formData.receipt) {
        payload.append("receipt", formData.receipt);
      }

      if (isEditMode) {
        await axios.put(
          `http://127.0.0.1:8000/api/expenses/${editExpense.id}/`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
        alert("Expense updated successfully");
      } else {
        await axios.post("http://127.0.0.1:8000/api/expenses/", payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
        alert("Expense added successfully");
      }

      navigate("/expenses");
    } catch (err) {
      console.error("Expense save error:", err);
      console.error("Response:", err.response?.data);

      if (err.response?.status === 401) {
        localStorage.clear();
        alert("Session expired. Please login again.");
        navigate("/login");
      } else {
        setError("Failed to save expense");
      }
    } finally {
      setLoading(false);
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
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-bold">
                  {isEditMode ? "Edit Expense" : "Add New Expense"}
                </h2>
                <p className="text-muted mb-0">
                  {isEditMode
                    ? "Update your expense transaction"
                    : "Record a new expense transaction"}
                </p>
              </div>

              <button
                className="btn btn-secondary"
                onClick={() => navigate("/expenses")}
              >
                ← Back
              </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="card shadow">
              <div className="card-header bg-danger text-white">
                <h5 className="mb-0">Expense Details</h5>
              </div>

              <div className="card-body">
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label">Description</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Starbucks Coffee"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-3 mb-3">
                    <label className="form-label">Amount</label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="₹0"
                      name="amount"
                      value={formData.amount}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-3 mb-3">
                    <label className="form-label">Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="col-md-12 mb-3">
                    <button
                      className="btn btn-outline-success"
                      type="button"
                    >
                      ✨ Detect Category with AI
                    </button>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">Category</label>

                    <div className="input-group">
                      <select
                        className="form-select"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        disabled={pageLoading}
                      >
                        <option value="">
                          {pageLoading ? "Loading categories..." : "Select Category"}
                        </option>

                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>

                      <button
                        className="btn btn-outline-primary"
                        type="button"
                        onClick={handleAddCategory}
                      >
                        +
                      </button>
                    </div>

                    <small className="text-muted">
                      Click + to add a new category
                    </small>
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label">
                      Receipt Image (Optional)
                    </label>

                    <input
                      type="file"
                      className="form-control"
                      accept="image/*"
                      name="receipt"
                      onChange={handleChange}
                    />

                    <small className="text-muted">
                      Upload bill or receipt
                    </small>
                  </div>

                  <div className="col-md-12 mb-4">
                    <label className="form-label">Notes (Optional)</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      placeholder="Additional information..."
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                    ></textarea>
                  </div>

                  <div className="col-md-12 text-end">
                    <button
                      className="btn btn-secondary me-2"
                      onClick={() => navigate("/expenses")}
                    >
                      Cancel
                    </button>

                    <button
                      className="btn btn-danger"
                      onClick={handleSaveExpense}
                      disabled={loading}
                    >
                      {loading
                        ? (isEditMode ? "Updating..." : "Saving...")
                        : (isEditMode ? "Update Expense" : "Save Expense")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default AddExpense;

