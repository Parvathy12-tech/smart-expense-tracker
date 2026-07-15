import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <div
      className="bg-dark text-white p-3"
      style={{
        minHeight: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      <h4 className="mb-4">Expense Tracker</h4>

      <ul className="nav flex-column gap-2">
        <li className="nav-item">
          <NavLink to="/dashboard" className="nav-link text-white">
            🏠 Dashboard
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/income" className="nav-link text-white">
            💰 Income
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/expenses" className="nav-link text-white">
            💸 Expenses
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/reports" className="nav-link text-white">
            📊 Reports
          </NavLink>
        </li>

        <li className="nav-item">
          <NavLink to="/profile" className="nav-link text-white">
            ⚙️ Settings
          </NavLink>
        </li>
      </ul>
    </div>
  );
}

export default Sidebar;