
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import DashboardCard from "../../components/DashboardCard";

function Reports() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [incomeData, setIncomeData] = useState([]);
  const [expenseData, setExpenseData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    fromDate: "",
    toDate: "",
  });

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError("");

      const [incomeRes, expenseRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/api/income/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        axios.get("http://127.0.0.1:8000/api/expenses/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      setIncomeData(incomeRes.data || []);
      setExpenseData(expenseRes.data || []);
    } catch (err) {
      console.error("Reports fetch error:", err);
      console.error("Response:", err.response?.data);

      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      } else {
        setError("Failed to load report data");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const clearFilters = () => {
    setFilters({
      fromDate: "",
      toDate: "",
    });
  };

  const isWithinDateRange = (date) => {
    if (!date) return false;

    const itemDate = new Date(date);
    const from = filters.fromDate ? new Date(filters.fromDate) : null;
    const to = filters.toDate ? new Date(filters.toDate) : null;

    if (from && itemDate < from) return false;
    if (to && itemDate > to) return false;

    return true;
  };

  const filteredIncome = useMemo(() => {
    return incomeData.filter((item) => {
      if (!filters.fromDate && !filters.toDate) return true;
      return isWithinDateRange(item.date);
    });
  }, [incomeData, filters]);

  const filteredExpenses = useMemo(() => {
    return expenseData.filter((item) => {
      if (!filters.fromDate && !filters.toDate) return true;
      return isWithinDateRange(item.date);
    });
  }, [expenseData, filters]);

  const totalIncome = filteredIncome.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const totalExpense = filteredExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const netBalance = totalIncome - totalExpense;

  const reportRows = useMemo(() => {
    const incomeRows = filteredIncome.map((item) => ({
      id: `income-${item.id}`,
      date: item.date,
      type: "Income",
      category: item.category_name || "Income",
      description: item.source || item.title || item.description || "-",
      amount: Number(item.amount || 0),
    }));

    const expenseRows = filteredExpenses.map((item) => ({
      id: `expense-${item.id}`,
      date: item.date,
      type: "Expense",
      category: item.category_name || "Expense",
      description: item.title || item.description || "-",
      amount: Number(item.amount || 0),
    }));

    return [...incomeRows, ...expenseRows].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
  }, [filteredIncome, filteredExpenses]);

  const formatCurrency = (value) => {
    return `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-GB");
  };

  const handleExportCSV = () => {
    if (reportRows.length === 0) {
      alert("No report data available to export");
      return;
    }

    const headers = ["Date", "Type", "Category", "Description", "Amount"];
    const rows = reportRows.map((item) => [
      formatDate(item.date),
      item.type,
      item.category,
      item.description,
      item.amount,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "financial_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    if (reportRows.length === 0) {
      alert("No report data available to export");
      return;
    }

    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Financial Report", 14, 18);

    doc.setFontSize(11);
    doc.text(`Generated on: ${new Date().toLocaleDateString("en-GB")}`, 14, 28);

    let filterText = "Date Range: All Records";
    if (filters.fromDate || filters.toDate) {
      filterText = `Date Range: ${filters.fromDate || "Start"} to ${filters.toDate || "End"}`;
    }
    doc.text(filterText, 14, 35);

    doc.setFontSize(12);
    doc.text(`Total Income: ${formatCurrency(totalIncome)}`, 14, 48);
    doc.text(`Total Expense: ${formatCurrency(totalExpense)}`, 14, 56);
    doc.text(`Net Balance: ${formatCurrency(netBalance)}`, 14, 64);

    const tableData = reportRows.map((item) => [
      formatDate(item.date),
      item.type,
      item.category,
      item.description,
      formatCurrency(item.amount),
    ]);

    autoTable(doc, {
      startY: 72,
      head: [["Date", "Type", "Category", "Description", "Amount"]],
      body: tableData,
      styles: {
        fontSize: 10,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [33, 37, 41],
      },
      columnStyles: {
        4: { halign: "right" },
      },
    });

    doc.save("financial_report.pdf");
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
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
              <div>
                <h2 className="fw-bold mb-1">Financial Reports</h2>
                <p className="text-muted mb-0">
                  Analyze income, expenses, and overall balance
                </p>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <button
                  className="btn btn-outline-danger"
                  onClick={handleExportPDF}
                >
                  Export PDF
                </button>

                <button
                  className="btn btn-success"
                  onClick={handleExportCSV}
                >
                  Export CSV
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() => navigate("/analytics")}
                >
                  View Analytics
                </button>
              </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="row g-3 mb-4">
              <div className="col-md-4">
                <DashboardCard
                  title="Total Income"
                  amount={loading ? "Loading..." : formatCurrency(totalIncome)}
                  color="text-success"
                />
              </div>

              <div className="col-md-4">
                <DashboardCard
                  title="Total Expenses"
                  amount={loading ? "Loading..." : formatCurrency(totalExpense)}
                  color="text-danger"
                />
              </div>

              <div className="col-md-4">
                <DashboardCard
                  title="Net Balance"
                  amount={loading ? "Loading..." : formatCurrency(netBalance)}
                  color="text-primary"
                />
              </div>
            </div>

            <div className="card shadow mb-4">
              <div className="card-header bg-white">
                <h5 className="mb-0">Filter Report</h5>
              </div>

              <div className="card-body">
                <div className="row align-items-end">
                  <div className="col-md-4 mb-3">
                    <label className="form-label">From Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="fromDate"
                      value={filters.fromDate}
                      onChange={handleFilterChange}
                    />
                  </div>

                  <div className="col-md-4 mb-3">
                    <label className="form-label">To Date</label>
                    <input
                      type="date"
                      className="form-control"
                      name="toDate"
                      value={filters.toDate}
                      onChange={handleFilterChange}
                    />
                  </div>

                  <div className="col-md-4 mb-3">
                    <button
                      className="btn btn-secondary w-100"
                      onClick={clearFilters}
                    >
                      Clear Filters
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="card shadow">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Report Details</h5>
                <span className="text-muted small">
                  {loading ? "Loading..." : `${reportRows.length} records`}
                </span>
              </div>

              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-hover align-middle">
                    <thead className="table-dark">
                      <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Category</th>
                        <th>Description</th>
                        <th className="text-end">Amount</th>
                      </tr>
                    </thead>

                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="5" className="text-center">
                            Loading report data...
                          </td>
                        </tr>
                      ) : reportRows.length > 0 ? (
                        reportRows.map((item) => (
                          <tr key={item.id}>
                            <td>{formatDate(item.date)}</td>
                            <td>
                              <span
                                className={`badge ${
                                  item.type === "Income"
                                    ? "bg-success"
                                    : "bg-danger"
                                }`}
                              >
                                {item.type}
                              </span>
                            </td>
                            <td>{item.category}</td>
                            <td>{item.description}</td>
                            <td
                              className={`text-end fw-bold ${
                                item.type === "Income"
                                  ? "text-success"
                                  : "text-danger"
                              }`}
                            >
                              {formatCurrency(item.amount)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-center">
                            No report data found for the selected date range
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {!loading && (
                  <div className="mt-4 border-top pt-3">
                    <div className="row text-center">
                      <div className="col-md-4 mb-2">
                        <h6 className="text-muted mb-1">Income</h6>
                        <p className="fw-bold text-success mb-0">
                          {formatCurrency(totalIncome)}
                        </p>
                      </div>

                      <div className="col-md-4 mb-2">
                        <h6 className="text-muted mb-1">Expenses</h6>
                        <p className="fw-bold text-danger mb-0">
                          {formatCurrency(totalExpense)}
                        </p>
                      </div>

                      <div className="col-md-4 mb-2">
                        <h6 className="text-muted mb-1">Net Balance</h6>
                        <p className="fw-bold text-primary mb-0">
                          {formatCurrency(netBalance)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Reports;
