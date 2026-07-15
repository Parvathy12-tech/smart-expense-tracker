import { useNavigate } from "react-router-dom";

function AdminNavbar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("refresh"); // if stored
    navigate("/");
  };

  return (
    <nav className="navbar navbar-light bg-light px-3 shadow-sm">
      <span className="navbar-brand mb-0 h5">
        Admin Panel
      </span>

      <div className="d-flex gap-2">

        <button
          className="btn btn-outline-dark btn-sm"
          onClick={() => navigate("/admin")}
        >
          Dashboard
        </button>

        <button
          className="btn btn-outline-primary btn-sm"
          onClick={() => navigate("/admin/users")}
        >
          Users
        </button>

        <button
          className="btn btn-danger btn-sm"
          onClick={handleLogout}
        >
          Logout
        </button>

      </div>
    </nav>
  );
}

export default AdminNavbar;