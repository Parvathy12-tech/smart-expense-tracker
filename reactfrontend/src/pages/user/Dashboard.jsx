import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
import DashboardCard from "../../components/DashboardCard";
import TransactionTable from "../../components/TransactionTable";

function Dashboard() {
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    savings: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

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

      const incomes = incomeRes.data;
      const expenses = expenseRes.data;

      const totalIncome = incomes.reduce(
        (sum, item) => sum + Number(item.amount),
        0
      );

      const totalExpense = expenses.reduce(
        (sum, item) => sum + Number(item.amount),
        0
      );

      const balance = totalIncome - totalExpense;

      const formattedIncome = incomes.map((item) => ({
        id: `income-${item.id}`,
        date: item.date,
        category_name: item.category_name || "Income Category",
        amount: item.amount,
        type: "Income",
      }));

      const formattedExpenses = expenses.map((item) => ({
        id: `expense-${item.id}`,
        date: item.date,
        category_name: item.category_name || "Expense Category",
        amount: item.amount,
        type: "Expense",
      }));

      const allTransactions = [...formattedIncome, ...formattedExpenses]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

      setTransactions(allTransactions);

      setSummary({
        totalIncome,
        totalExpense,
        balance,
        savings: balance,
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      console.error("Response data:", err.response?.data);
      console.error("Status:", err.response?.status);

      setError(
        err.response?.data?.detail || "Failed to load dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardData();
}, []);





  const formatCurrency = (value) => {
    return `₹${Number(value).toLocaleString("en-IN")}`;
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
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="row g-3">
              <div className="col-md-3">
                <DashboardCard
                  title="Balance"
                  amount={loading ? "Loading..." : formatCurrency(summary.balance)}
                  color="text-primary"
                />
              </div>

              <div className="col-md-3">
                <DashboardCard
                  title="Income"
                  amount={loading ? "Loading..." : formatCurrency(summary.totalIncome)}
                  color="text-success"
                />
              </div>

              <div className="col-md-3">
                <DashboardCard
                  title="Expense"
                  amount={loading ? "Loading..." : formatCurrency(summary.totalExpense)}
                  color="text-danger"
                />
              </div>

              <div className="col-md-3">
                <DashboardCard
                  title="Savings"
                  amount={loading ? "Loading..." : formatCurrency(summary.savings)}
                  color="text-warning"
                />
              </div>
            </div>

            <TransactionTable transactions={transactions} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;