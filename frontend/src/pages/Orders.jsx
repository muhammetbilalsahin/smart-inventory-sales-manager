import { useEffect, useState } from "react";
import axios from "../api/axios";
import { toast } from "react-toastify";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));
  const isAdmin = user?.role === "admin";

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/orders");
      setOrders(data);
    } catch (err) {
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await axios.put(`/orders/${orderId}/status`, { status });
      toast.success(`Order ${status}`);
      fetchOrders();
    } catch (err) {
      toast.error("Failed to update order");
    } finally {
      setUpdatingId(null);
    }
  };

  const statusStyle = (status) => {
    switch (status) {
      case "completed":
        return { color: "green", fontWeight: "bold" };
      case "cancelled":
        return { color: "red", fontWeight: "bold" };
      default:
        return { color: "orange", fontWeight: "bold" };
    }
  };

  return (
    <div>
      <h1>Orders</h1>

      {loading && <p>Loading orders...</p>}

      {!loading && orders.length === 0 && (
        <p>No orders found</p>
      )}

      {orders.map((order) => (
        <div
          key={order._id}
          style={{
            border: "1px solid #ddd",
            padding: 16,
            marginBottom: 16,
            borderRadius: 4,
          }}
        >
          <p>
            <strong>Order ID:</strong> {order._id}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            <span style={statusStyle(order.status)}>
              {order.status}
            </span>
          </p>

          <p>
            <strong>Total:</strong> ${order.totalAmount}
          </p>

          <p>
            <strong>Created:</strong>{" "}
            {new Date(order.createdAt).toLocaleString()}
          </p>

          <h4>Items</h4>
          <ul>
            {order.items.map((item) => (
              <li key={item._id}>
                {item.product?.name} × {item.quantity} — $
                {item.price}
              </li>
            ))}
          </ul>

          {/* ADMIN ACTIONS */}
          {isAdmin && order.status === "pending" && (
            <div style={{ marginTop: 10 }}>
              <button
                onClick={() =>
                  updateStatus(order._id, "completed")
                }
                disabled={updatingId === order._id}
              >
                {updatingId === order._id
                  ? "Updating..."
                  : "Complete"}
              </button>

              <button
                onClick={() =>
                  updateStatus(order._id, "cancelled")
                }
                disabled={updatingId === order._id}
                style={{ marginLeft: 10 }}
              >
                {updatingId === order._id
                  ? "Updating..."
                  : "Cancel"}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
