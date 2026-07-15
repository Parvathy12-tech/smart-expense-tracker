import { useEffect, useMemo, useState } from "react";
import axios from "axios";

function Transactions() {
  const token = localStorage.getItem("token");

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    type: "All",
    date: "",
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/api/admin/transactions/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTransactions(res.data);
    } catch (err) {
      console.log(err);
      alert("Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const typeMatch =
        filters.type === "All"
          ? true
          : item.type === filters.type;

      const dateMatch =
        filters.date === ""
          ? true
          : item.date === filters.date;

      return typeMatch && dateMatch;
    });
  }, [transactions, filters]);

  const formatCurrency = (amount) => {
    return `Rs. ${Number(amount).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-GB");
  };

  return (
    <div className="container mt-4">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <h2 className="fw-bold">
          All Transactions
        </h2>

        <div className="d-flex gap-2">

          <select
            className="form-select"
            value={filters.type}
            onChange={(e) =>
              setFilters({
                ...filters,
                type: e.target.value,
              })
            }
          >
            <option>All</option>
            <option>Income</option>
            <option>Expense</option>
          </select>

          <input
            type="date"
            className="form-control"
            value={filters.date}
            onChange={(e) =>
              setFilters({
                ...filters,
                date: e.target.value,
              })
            }
          />

        </div>

      </div>

      <div className="card shadow">

        <div className="card-body table-responsive">

          <table className="table table-hover">

            <thead className="table-dark">

              <tr>
                <th>User</th>
                <th>Category</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Date</th>
              </tr>

            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center"
                  >
                    Loading...
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="text-center"
                  >
                    No Transactions Found
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((item) => (
                  <tr key={item.id}>

                    <td>{item.user}</td>

                    <td>{item.category}</td>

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

                    <td
                      className={
                        item.type === "Income"
                          ? "text-success fw-bold"
                          : "text-danger fw-bold"
                      }
                    >
                      {item.type === "Income"
                        ? "+"
                        : "-"}{" "}
                      {formatCurrency(item.amount)}
                    </td>

                    <td>{formatDate(item.date)}</td>

                  </tr>
                ))
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default Transactions;