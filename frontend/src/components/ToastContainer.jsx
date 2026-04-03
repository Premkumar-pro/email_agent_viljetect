import { useEffect, useState } from "react";
import { subscribe } from "./toast";
import "../styles/toast.css";

let toastId = 0;

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    return subscribe((toast) => {
      const id = toastId++;
      setToasts((prev) => [...prev, { id, ...toast }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3500);
    });
  }, []);

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <span className="toast-icon material-symbols-outlined">
            {toast.type === "success"
              ? "check_circle"
              : toast.type === "error"
              ? "error"
              : toast.type === "warning"
              ? "warning"
              : "info"}
          </span>
          <span className="toast-message">{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
