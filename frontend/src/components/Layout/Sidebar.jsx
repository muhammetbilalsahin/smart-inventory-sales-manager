import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";

export default function Sidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside
      style={{
        width: 220,
        background: "#1e293b",
        color: "#fff",
        padding: 20,
        minHeight: "100vh",
      }}
    >
      <h2 style={{ marginBottom: 30 }}>Admin Panel</h2>

      <nav style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <NavLink to="/" style={linkStyle}>
          Dashboard
        </NavLink>
        <NavLink to="/products" style={linkStyle}>
          Products
        </NavLink>
        <NavLink to="/orders" style={linkStyle}>
          Orders
        </NavLink>
      </nav>

      <button
        onClick={handleLogout}
        style={{
          marginTop: 40,
          width: "100%",
          padding: 10,
          background: "#ef4444",
          color: "#fff",
          border: "none",
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </aside>
  );
}

const linkStyle = ({ isActive }) => ({
  color: isActive ? "#38bdf8" : "#fff",
  textDecoration: "none",
  fontWeight: isActive ? "bold" : "normal",
});
