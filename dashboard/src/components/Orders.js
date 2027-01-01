import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import apiClient from "../api/client";
import GeneralContext from "./GeneralContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const statusColors = {
  EXECUTED: "var(--accent-primary)",
  PENDING: "var(--warning)",
  CANCELLED: "var(--text-muted)",
  REJECTED: "var(--danger)",
};

const Orders = () => {
  const [failed, setFailed] = useState(false);
  const [allOrders, setAllOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { portfolioVersion, triggerRefresh } = useContext(GeneralContext);
  const { refreshAccount } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    setIsLoading(true);
    setFailed(false);
    apiClient
      .get("/api/orders")
      .then((res) => setAllOrders(res.data || []))
      .catch(() => setFailed(true))
      .finally(() => setIsLoading(false));
  }, [portfolioVersion]);

  const handleCancelOrder = async (orderId) => {
    try {
      const res = await apiClient.post(`/api/orders/${orderId}/cancel`);
      await refreshAccount();
      triggerRefresh();
      showToast(res.data.message || "Pending order cancelled.", "info");
    } catch (err) {
      showToast(err.response?.data?.message || "Could not cancel order.", "error");
    }
  };

  if (failed) return <div className="card" role="alert">Could not load orders. <button className="btn btn-outline" onClick={triggerRefresh}>Retry</button></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders ({allOrders.length})</h1>
          <p className="page-subtitle">Track executed, pending limit, cancelled, and rejected orders.</p>
        </div>
        <Link to="/trade" className="btn btn-green">
          New Order
        </Link>
      </div>

      <div className="card">
        {isLoading ? (
          <div className="skeleton" style={{ height: "180px" }} />
        ) : allOrders.length === 0 ? (
          <div className="empty-state">
            <h4>You haven't placed any orders yet</h4>
            <p>Start simulated paper trading from the Markets or Paper Trading tab.</p>
            <Link to="/trade" className="btn btn-blue">
              Go to Paper Trading
            </Link>
          </div>
        ) : (
          <div className="order-table">
            <table>
              <thead>
                <tr>
                  <th>Instrument</th>
                  <th>Type</th>
                  <th>Mode</th>
                  <th>Qty.</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {allOrders.map((order) => (
                  <tr key={order._id}>
                    <td><strong>{order.name}</strong></td>
                    <td>{order.orderType || "MARKET"}</td>
                    <td className={order.mode === "BUY" ? "profit" : "loss"}>
                      {order.mode}
                    </td>
                    <td>{order.qty}</td>
                    <td>₹{Number(order.executedPrice ?? order.price).toFixed(2)}</td>
                    <td style={{ color: statusColors[order.status] || "var(--text-primary)", fontWeight: 600 }}>
                      {order.status || "EXECUTED"}
                    </td>
                    <td>
                      {order.status === "PENDING" ? (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(order._id)}
                          className="btn btn-outline"
                          style={{ padding: "4px 10px", fontSize: "12px", color: "var(--danger)" }}
                        >
                          Cancel
                        </button>
                      ) : (
                        <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
