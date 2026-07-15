import { Outlet } from "react-router-dom";
import { NavLink } from "react-router-dom";
import AdminNavbar from "../../components/AdminNavbar";

function AdminLayout() {
  return (
    <div className="container-fluid">
      <div className="row">

        {/* Sidebar */}
        <div className="col-md-2 bg-dark text-white min-vh-100 p-3">

          <h4 className="mb-4">Admin Panel</h4>

          <div className="d-flex flex-column gap-2">

            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                isActive ? "btn btn-light" : "btn btn-outline-light"
              }
            >
              Dashboard
            </NavLink>

            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                isActive ? "btn btn-light" : "btn btn-outline-light"
              }
            >
              Users
            </NavLink>

            <NavLink
              to="/admin/transactions"
              className={({ isActive }) =>
                isActive ? "btn btn-light" : "btn btn-outline-light"
              }
            >
              Transactions
            </NavLink>

            <NavLink
              to="/admin/reports"
              className={({ isActive }) =>
                isActive ? "btn btn-light" : "btn btn-outline-light"
              }
            >
              Reports
            </NavLink>

          </div>

        </div>

        {/* Main Content */}
        <div className="col-md-10 p-0">

          <AdminNavbar />

          <div className="p-3">
            <Outlet />
          </div>

        </div>

      </div>
    </div>
  );
}

export default AdminLayout;