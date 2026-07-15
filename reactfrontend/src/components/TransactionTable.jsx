function TransactionTable({ transactions = [], loading = false }) {
  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-GB");
  };

  return (
    <div className="card shadow mt-4">
      <div className="card-header">
        <h5>Recent Transactions</h5>
      </div>

      <div className="card-body">
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center">
                  Loading transactions...
                </td>
              </tr>
            ) : transactions.length > 0 ? (
              transactions.map((item) => (
                <tr key={item.id}>
                  <td>{formatDate(item.date)}</td>
                  <td>{item.category_name}</td>
                  <td
                    className={
                      item.type === "Expense"
                        ? "text-danger"
                        : "text-success"
                    }
                  >
                    {item.type === "Expense" ? "- " : "+ "}₹
                    {Number(item.amount).toLocaleString("en-IN")}
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        item.type === "Expense"
                          ? "bg-danger"
                          : "bg-success"
                      }`}
                    >
                      {item.type}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center">
                  No transactions found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TransactionTable;