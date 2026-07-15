
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import DashboardCard from "../../components/DashboardCard";

function Analytics() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [incomeData, setIncomeData] = useState([]);
  const [expenseData, setExpenseData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const CHART_COLORS = [
    "#0d6efd",
    "#dc3545",
    "#198754",
    "#ffc107",
    "#6f42c1",
    "#fd7e14",
    "#20c997",
    "#6610f2",
  ];

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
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
      console.error("Analytics fetch error:", err);
      console.error("Response:", err.response?.data);

      if (err.response?.status === 401) {
        localStorage.clear();
        navigate("/login");
      } else {
        setError("Failed to load analytics data");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return `Rs. ${Number(value || 0).toLocaleString("en-IN")}`;
  };

  const totalIncome = useMemo(() => {
    return incomeData.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [incomeData]);

  const totalExpense = useMemo(() => {
    return expenseData.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [expenseData]);

  const netSavings = totalIncome - totalExpense;

  const savingsRate = totalIncome > 0
    ? ((netSavings / totalIncome) * 100).toFixed(1)
    : 0;

  const totalTransactions = incomeData.length + expenseData.length;

  const thisMonthExpense = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return expenseData
      .filter((item) => {
        const d = new Date(item.date);
        return (
          d.getMonth() === currentMonth &&
          d.getFullYear() === currentYear
        );
      })
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
  }, [expenseData]);

  const incomeExpenseChartData = useMemo(() => {
    return [
      {
        name: "Income",
        amount: totalIncome,
      },
      {
        name: "Expense",
        amount: totalExpense,
      },
    ];
  }, [totalIncome, totalExpense]);

  const expenseCategoryData = useMemo(() => {
    const categoryMap = {};

    expenseData.forEach((item) => {
      const categoryName = item.category_name || "Other";
      categoryMap[categoryName] =
        (categoryMap[categoryName] || 0) + Number(item.amount || 0);
    });

    return Object.keys(categoryMap).map((key) => ({
      name: key,
      value: categoryMap[key],
    }));
  }, [expenseData]);

  const monthlyTrendData = useMemo(() => {
    const monthMap = {};

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    incomeData.forEach((item) => {
      if (!item.date) return;
      const d = new Date(item.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!monthMap[key]) {
        monthMap[key] = {
          month: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
          income: 0,
          expense: 0,
          sortDate: new Date(d.getFullYear(), d.getMonth(), 1),
        };
      }
      monthMap[key].income += Number(item.amount || 0);
    });

    expenseData.forEach((item) => {
      if (!item.date) return;
      const d = new Date(item.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (!monthMap[key]) {
        monthMap[key] = {
          month: `${monthNames[d.getMonth()]} ${d.getFullYear()}`,
          income: 0,
          expense: 0,
          sortDate: new Date(d.getFullYear(), d.getMonth(), 1),
        };
      }
      monthMap[key].expense += Number(item.amount || 0);
    });

    return Object.values(monthMap)
      .sort((a, b) => a.sortDate - b.sortDate)
      .map(({ month, income, expense }) => ({
        month,
        income,
        expense,
      }));
  }, [incomeData, expenseData]);

  const highestExpenseCategory = useMemo(() => {
    if (!expenseCategoryData.length) return null;

    return expenseCategoryData.reduce((max, item) =>
      item.value > max.value ? item : max
    );
  }, [expenseCategoryData]);

  const insightMessage = useMemo(() => {
    if (!expenseData.length && !incomeData.length) {
      return "No financial records available yet. Add income and expenses to view analytics insights.";
    }

    if (totalIncome === 0 && totalExpense > 0) {
      return "You have expenses recorded, but no income entries yet. Add income records for better financial analysis.";
    }

    if (netSavings < 0) {
      return "Your expenses are higher than your income. Consider reducing spending in the highest expense category to improve savings.";
    }

    if (Number(savingsRate) >= 30) {
      return "Your savings rate looks healthy. Keep tracking your major expense categories to maintain strong financial control.";
    }

    return "Your finances are on track, but there is room to improve savings by monitoring recurring expenses and high-spending categories.";
  }, [expenseData, incomeData, totalIncome, totalExpense, netSavings, savingsRate]);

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
                <h2 className="fw-bold mb-1">Financial Analytics</h2>
                <p className="text-muted mb-0">
                  Visual insights into your income, expenses, and savings trends
                </p>
              </div>

              <button
                className="btn btn-secondary"
                onClick={() => navigate("/reports")}
              >
                ← Back to Reports
              </button>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="row g-3 mb-4">
              <div className="col-md-3">
                <DashboardCard
                  title="Total Income"
                  amount={loading ? "Loading..." : formatCurrency(totalIncome)}
                  color="text-success"
                />
              </div>

              <div className="col-md-3">
                <DashboardCard
                  title="Total Expense"
                  amount={loading ? "Loading..." : formatCurrency(totalExpense)}
                  color="text-danger"
                />
              </div>

              <div className="col-md-3">
                <DashboardCard
                  title="Net Savings"
                  amount={loading ? "Loading..." : formatCurrency(netSavings)}
                  color="text-primary"
                />
              </div>

              <div className="col-md-3">
                <DashboardCard
                  title="Savings Rate"
                  amount={loading ? "Loading..." : `${savingsRate}%`}
                  color="text-warning"
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-4">
                <div className="card shadow h-100">
                  <div className="card-header bg-white">
                    <h5 className="mb-0">Income vs Expense</h5>
                  </div>

                  <div className="card-body" style={{ height: "320px" }}>
                    {loading ? (
                      <div className="d-flex justify-content-center align-items-center h-100">
                        Loading chart...
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={incomeExpenseChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => formatCurrency(value)} />
                          <Legend />
                          <Bar dataKey="amount" fill="#0d6efd" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-md-6 mb-4">
                <div className="card shadow h-100">
                  <div className="card-header bg-white">
                    <h5 className="mb-0">Expense by Category</h5>
                  </div>

                  <div className="card-body" style={{ height: "320px" }}>
                    {loading ? (
                      <div className="d-flex justify-content-center align-items-center h-100">
                        Loading chart...
                      </div>
                    ) : expenseCategoryData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={expenseCategoryData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={95}
                            label
                          >
                            {expenseCategoryData.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={CHART_COLORS[index % CHART_COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => formatCurrency(value)} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="d-flex justify-content-center align-items-center h-100 text-muted">
                        No expense category data available
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="card shadow mb-4">
              <div className="card-header bg-white">
                <h5 className="mb-0">Monthly Income & Expense Trend</h5>
              </div>

              <div className="card-body" style={{ height: "350px" }}>
                {loading ? (
                  <div className="d-flex justify-content-center align-items-center h-100">
                    Loading chart...
                  </div>
                ) : monthlyTrendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyTrendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="income"
                        stroke="#198754"
                        strokeWidth={3}
                      />
                      <Line
                        type="monotone"
                        dataKey="expense"
                        stroke="#dc3545"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="d-flex justify-content-center align-items-center h-100 text-muted">
                    No monthly trend data available
                  </div>
                )}
              </div>
            </div>

            <div className="card shadow">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">Analytics Insights</h5>
              </div>

              <div className="card-body">
                {loading ? (
                  <p className="mb-0">Loading insights...</p>
                ) : (
                  <div className="row">
                    <div className="col-md-6">
                      <p>
                        <strong>Total Transactions:</strong> {totalTransactions}
                      </p>
                      <p>
                        <strong>This Month Expense:</strong>{" "}
                        {formatCurrency(thisMonthExpense)}
                      </p>
                      <p>
                        <strong>Highest Expense Category:</strong>{" "}
                        {highestExpenseCategory
                          ? `${highestExpenseCategory.name} (${formatCurrency(highestExpenseCategory.value)})`
                          : "No category data"}
                      </p>
                    </div>

                    <div className="col-md-6">
                      <p>
                        <strong>Net Savings:</strong> {formatCurrency(netSavings)}
                      </p>
                      <p>
                        <strong>Savings Rate:</strong> {savingsRate}%
                      </p>
                      <p className="mb-0">
                        <strong>Insight:</strong> {insightMessage}
                      </p>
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

export default Analytics;
