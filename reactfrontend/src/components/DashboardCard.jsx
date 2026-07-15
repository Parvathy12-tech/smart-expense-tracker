function DashboardCard({ title, amount, color }) {
  return (
    <div className="card shadow text-center">
      <div className="card-body">
        <h5>{title}</h5>

        <h3 className={color}>
          {amount}
        </h3>
      </div>
    </div>
  );
}

export default DashboardCard;