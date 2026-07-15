import { useEffect, useState } from "react";
import axios from "axios";
import DashboardCard from "../../components/DashboardCard";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
function AdminReports() {
  const token = localStorage.getItem("token");

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/api/admin/reports/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setReport(res.data);
    } catch (err) {
      console.log(err);
      alert("Failed to load reports");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    return `Rs. ${Number(value).toLocaleString("en-IN")}`;
  };
  const COLORS = ["#0d6efd", "#198754", "#ffc107", "#dc3545", "#6f42c1"];

const monthlyData =
  report?.monthly?.map((item) => ({
    month: item.month,
    Income: item.income,
    Expense: item.expense,
  })) || [];

const categoryData =
  report?.categories?.map((item) => ({
    name: item.category,
    value: item.amount,
  })) || [];

  const exportCSV = () => {
    if (!report) return;

    const rows = [
      ["Metric", "Value"],
      ["Total Users", report.summary.total_users],
      ["Total Income", report.summary.total_income],
      ["Total Expense", report.summary.total_expense],
      ["Net Profit", report.summary.net_profit],
    ];

    const csv = rows.map((row) => row.join(",")).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "admin_report.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <h4>Loading...</h4>
      </div>
    );
  }

  return (
    <div className="container mt-4">

      {/* Header */}

      <div className="d-flex justify-content-between align-items-center mb-4">

        <h2 className="fw-bold">Admin Reports</h2>

        <button
          className="btn btn-success"
          onClick={exportCSV}
        >
          Export CSV
        </button>

      </div>

      {/* Dashboard Cards */}

      <div className="row g-3 mb-4">

        <div className="col-md-3">
          <DashboardCard
            title="Total Users"
            amount={report.summary.total_users}
            color="text-primary"
          />
        </div>

        <div className="col-md-3">
          <DashboardCard
            title="Total Income"
            amount={formatCurrency(report.summary.total_income)}
            color="text-success"
          />
        </div>

        <div className="col-md-3">
          <DashboardCard
            title="Total Expenses"
            amount={formatCurrency(report.summary.total_expense)}
            color="text-danger"
          />
        </div>

        <div className="col-md-3">
          <DashboardCard
            title="Net Profit"
            amount={formatCurrency(report.summary.net_profit)}
            color="text-warning"
          />
        </div>

      </div>

      {/* Summary */}

      <div className="card shadow mb-4">

        <div className="card-header bg-white">
          <h5 className="mb-0">Report Summary</h5>
        </div>


        <div className="row mt-4">

  <div className="col-md-7 mb-4">

    <div className="card shadow">

      <div className="card-header bg-white">
        <h5 className="mb-0">
          Monthly Income vs Expense
        </h5>
      </div>

      <div className="card-body">

        <ResponsiveContainer width="100%" height={300}>

          <BarChart data={monthlyData}>

            <CartesianGrid strokeDasharray="3 3"/>

            <XAxis dataKey="month"/>

            <YAxis/>

            <Tooltip/>

            <Legend/>

            <Bar
              dataKey="Income"
              fill="#198754"
            />

            <Bar
              dataKey="Expense"
              fill="#dc3545"
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>

  </div>

  <div className="col-md-5 mb-4">

    <div className="card shadow">

      <div className="card-header bg-white">
        <h5 className="mb-0">
          Expense Categories
        </h5>
      </div>

      <div className="card-body">

        <ResponsiveContainer width="100%" height={300}>

          <PieChart>

            <Pie
              data={categoryData}
              dataKey="value"
              nameKey="name"
              outerRadius={100}
              label
            >

              {categoryData.map((entry,index)=>(

                <Cell
                  key={index}
                  fill={COLORS[index % COLORS.length]}
                />

              ))}

            </Pie>

            <Tooltip/>

            <Legend/>

          </PieChart>

        </ResponsiveContainer>

      </div>

    </div>

  </div>

</div>

        <div className="card-body">

          <table className="table table-bordered">

            <tbody>

              <tr>
                <th>Total Users</th>
                <td>{report.summary.total_users}</td>
              </tr>

              <tr>
                <th>Total Income</th>
                <td className="text-success fw-bold">
                  {formatCurrency(report.summary.total_income)}
                </td>
              </tr>

              <tr>
                <th>Total Expense</th>
                <td className="text-danger fw-bold">
                  {formatCurrency(report.summary.total_expense)}
                </td>
              </tr>

              <tr>
                <th>Net Profit</th>
                <td className="text-primary fw-bold">
                  {formatCurrency(report.summary.net_profit)}
                </td>
              </tr>

            </tbody>

          </table>

        </div>

      </div>

      {/* Monthly Report */}

      <div className="card shadow mb-4">

        <div className="card-header bg-white">
          <h5 className="mb-0">Monthly Overview</h5>
        </div>

        <div className="card-body table-responsive">

          <table className="table table-hover">

            <thead className="table-dark">

              <tr>
                <th>Month</th>
                <th>Income</th>
                <th>Expense</th>
                <th>Profit</th>
              </tr>

            </thead>

            <tbody>

              {report.monthly.map((item, index) => (

                <tr key={index}>

                  <td>{item.month}</td>

                  <td className="text-success">
                    {formatCurrency(item.income)}
                  </td>

                  <td className="text-danger">
                    {formatCurrency(item.expense)}
                  </td>

                  <td className="text-primary fw-bold">
                    {formatCurrency(item.profit)}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

      {/* Expense Categories */}

      <div className="card shadow">

        <div className="card-header bg-white">
          <h5 className="mb-0">Expense Categories</h5>
        </div>

        <div className="card-body">

          <table className="table table-striped">

            <thead className="table-dark">

              <tr>
                <th>Category</th>
                <th>Amount</th>
                <th>Percentage</th>
              </tr>

            </thead>

            <tbody>

              {report.categories.map((item, index) => (

                <tr key={index}>

                  <td>{item.category}</td>

                  <td>{formatCurrency(item.amount)}</td>

                  <td>{item.percentage}%</td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default AdminReports;