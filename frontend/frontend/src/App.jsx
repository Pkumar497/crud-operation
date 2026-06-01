import { useState, useEffect } from "react";

const API = "http://localhost:5000/api/users";

const initialForm = { name: "", email: "", phone: "", age: "" };

export default function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => { fetchUsers(); }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(API);
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      showToast("Failed to fetch users", "error");
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email";
    if (!form.phone.trim()) e.phone = "Phone is required";
    else if (!/^\+?[\d\s\-()]{7,15}$/.test(form.phone)) e.phone = "Invalid phone";
    if (!form.age) e.age = "Age is required";
    else if (form.age < 1 || form.age > 120) e.age = "Age must be 1–120";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    try {
      const res = await fetch(editId ? `${API}/${editId}` : API, {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, age: Number(form.age) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      showToast(editId ? "User updated!" : "User created!");
      setForm(initialForm);
      setEditId(null);
      fetchUsers();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleEdit = (user) => {
    setForm({ name: user.name, email: user.email, phone: user.phone, age: user.age });
    setEditId(user.id);
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      showToast("User deleted");
      setDeleteConfirm(null);
      fetchUsers();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleCancel = () => {
    setForm(initialForm);
    setEditId(null);
    setErrors({});
  };

  const inputStyle = (field) => ({
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 14px",
    border: `1px solid ${errors[field] ? "var(--color-border-danger)" : "var(--color-border-secondary)"}`,
    borderRadius: "var(--border-radius-md)",
    fontSize: 14,
    background: "var(--color-background-primary)",
    color: "var(--color-text-primary)",
    outline: "none",
  });

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "2rem 1.5rem", fontFamily: "var(--font-sans)" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 20, right: 20, zIndex: 999,
          padding: "12px 20px", borderRadius: "var(--border-radius-md)",
          background: toast.type === "success" ? "var(--color-background-success)" : "var(--color-background-danger)",
          color: toast.type === "success" ? "var(--color-text-success)" : "var(--color-text-danger)",
          border: `0.5px solid ${toast.type === "success" ? "var(--color-border-success)" : "var(--color-border-danger)"}`,
          fontSize: 14, fontWeight: 500,
        }}>
          {toast.type === "success" ? "✓" : "✕"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: 26, fontWeight: 500, margin: "0 0 4px", color: "var(--color-text-primary)" }}>
          User Management
        </h1>
        <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: 14 }}>
          Create, read, update and delete user records
        </p>
      </div>

      {/* Form Card */}
      <div style={{
        background: "var(--color-background-primary)",
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-lg)",
        padding: "1.5rem",
        marginBottom: "2rem",
      }}>
        {/* <h2 style={{ fontSize: 16, fontWeight: 500, margin: "0 0 1.25rem", color: "var(--color-text-primary)" }}>
          {editId ? "✏️ Edit user" : "➕ Add new user"}
        </h2> */}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
          {[
            { key: "name", label: "Full name", type: "text", placeholder: "John Doe" },
            { key: "email", label: "Email address", type: "email", placeholder: "john@example.com" },
            { key: "phone", label: "Phone number", type: "tel", placeholder: "+91 98765 43210" },
            { key: "age", label: "Age", type: "number", placeholder: "25", min: 1, max: 120 },
          ].map(({ key, label, type, placeholder, min, max }) => (
            <div key={key}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 6 }}>
                {label}
              </label>
              <input
                type={type}
                placeholder={placeholder}
                value={form[key]}
                min={min}
                max={max}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                style={inputStyle(key)}
              />
              {errors[key] && (
                <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--color-text-danger)" }}>
                  {errors[key]}
                </p>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: "1.25rem" }}>
          <button
            onClick={handleSubmit}
            style={{
              padding: "9px 22px", fontSize: 14, fontWeight: 500,
              background: "var(--color-background-info)",
              color: "var(--color-text-info)",
              border: "0.5px solid var(--color-border-info)",
              borderRadius: "var(--border-radius-md)", cursor: "pointer",
            }}
          >
            {editId ? "Update user" : "Create user"}
          </button>
          {editId && (
            <button
              onClick={handleCancel}
              style={{
                padding: "9px 18px", fontSize: 14,
                background: "transparent",
                color: "var(--color-text-secondary)",
                border: "0.5px solid var(--color-border-secondary)",
                borderRadius: "var(--border-radius-md)", cursor: "pointer",
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: "1.5rem" }}>
        {[
          { label: "Total users", value: users.length },
          { label: "Avg age", value: users.length ? Math.round(users.reduce((s, u) => s + u.age, 0) / users.length) : "—" },
          { label: "Youngest", value: users.length ? Math.min(...users.map(u => u.age)) : "—" },
          { label: "Oldest", value: users.length ? Math.max(...users.map(u => u.age)) : "—" },
        ].map(({ label, value }) => (
          <div key={label} style={{
            background: "var(--color-background-secondary)",
            borderRadius: "var(--border-radius-md)",
            padding: "12px 16px",
          }}>
            <p style={{ margin: "0 0 4px", fontSize: 12, color: "var(--color-text-secondary)" }}>{label}</p>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{
        background: "var(--color-background-primary)",
        border: "0.5px solid var(--color-border-tertiary)",
        borderRadius: "var(--border-radius-lg)",
        overflow: "hidden",
      }}>
        <div style={{ padding: "1rem 1.25rem", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)" }}>
            All users
          </h2>
        </div>

        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-secondary)", fontSize: 14 }}>
            Loading…
          </div>
        ) : users.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-secondary)", fontSize: 14 }}>
            No users yet. Add one above.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  {["#", "Name", "Email", "Phone", "Age", "Actions"].map((h) => (
                    <th key={h} style={{
                      padding: "10px 16px", textAlign: "left", fontWeight: 500,
                      color: "var(--color-text-secondary)", fontSize: 13,
                      background: "var(--color-background-secondary)",
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((user, i) => (
                  <tr key={user.id} style={{
                    borderBottom: "0.5px solid var(--color-border-tertiary)",
                    background: editId === user.id ? "var(--color-background-info)" : "transparent",
                  }}>
                    <td style={{ padding: "12px 16px", color: "var(--color-text-tertiary)", fontSize: 12 }}>{i + 1}</td>
                    <td style={{ padding: "12px 16px", fontWeight: 500, color: "var(--color-text-primary)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: "50%",
                          background: "var(--color-background-info)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 12, fontWeight: 500, color: "var(--color-text-info)",
                          flexShrink: 0,
                        }}>
                          {user.name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase()}
                        </div>
                        {user.name}
                      </div>
                    </td>
                    <td style={{ padding: "12px 16px", color: "var(--color-text-secondary)" }}>{user.email}</td>
                    <td style={{ padding: "12px 16px", color: "var(--color-text-secondary)" }}>{user.phone}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{
                        padding: "2px 10px", fontSize: 12, borderRadius: 100,
                        background: "var(--color-background-success)",
                        color: "var(--color-text-success)",
                        border: "0.5px solid var(--color-border-success)",
                      }}>{user.age} yrs</span>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={() => handleEdit(user)}
                          style={{
                            padding: "5px 14px", fontSize: 13,
                            background: "transparent",
                            color: "var(--color-text-info)",
                            border: "0.5px solid var(--color-border-info)",
                            borderRadius: "var(--border-radius-md)", cursor: "pointer",
                          }}
                        >Edit</button>
                        <button
                          onClick={() => setDeleteConfirm(user)}
                          style={{
                            padding: "5px 14px", fontSize: 13,
                            background: "transparent",
                            color: "var(--color-text-danger)",
                            border: "0.5px solid var(--color-border-danger)",
                            borderRadius: "var(--border-radius-md)", cursor: "pointer",
                          }}
                        >Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 100,
          background: "rgba(0,0,0,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div style={{
            background: "var(--color-background-primary)",
            border: "0.5px solid var(--color-border-secondary)",
            borderRadius: "var(--border-radius-lg)",
            padding: "1.5rem", width: 340, maxWidth: "90vw",
          }}>
            <h3 style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 500 }}>Delete user?</h3>
            <p style={{ margin: "0 0 1.25rem", fontSize: 14, color: "var(--color-text-secondary)" }}>
              This will permanently delete <strong>{deleteConfirm.name}</strong>. This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => handleDelete(deleteConfirm.id)}
                style={{
                  padding: "9px 18px", fontSize: 14, fontWeight: 500,
                  background: "var(--color-background-danger)",
                  color: "var(--color-text-danger)",
                  border: "0.5px solid var(--color-border-danger)",
                  borderRadius: "var(--border-radius-md)", cursor: "pointer",
                }}
              >Yes, delete</button>
              <button
                onClick={() => setDeleteConfirm(null)}
                style={{
                  padding: "9px 18px", fontSize: 14,
                  background: "transparent",
                  color: "var(--color-text-secondary)",
                  border: "0.5px solid var(--color-border-secondary)",
                  borderRadius: "var(--border-radius-md)", cursor: "pointer",
                }}
              >Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}