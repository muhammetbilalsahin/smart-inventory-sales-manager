import { useEffect, useState } from "react";
import axios from "../api/axios";
import { toast } from "react-toastify";
import "./Dashboard.css";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get("/stats/dashboard");
      setStats(data);
    } catch {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <div className="dashboard">
      <div className="dashboard-card">
        <h3>Total Products</h3>
        <p>{stats.totalProducts}</p>
      </div>

      <div className="dashboard-card">
        <h3>Total Orders</h3>
        <p>{stats.totalOrders}</p>
      </div>

      <div className="dashboard-card">
        <h3>Total Revenue</h3>
        <p>${stats.totalRevenue}</p>
      </div>
    </div>
  );
}
