import { useAuth } from "../auth/useAuth";

export function DashboardPage() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          paddingBottom: "1rem",
          borderBottom: "1px solid #eee",
        }}
      >
        <h1 style={{ margin: 0, color: "#333" }}>ZTNA Dashboard</h1>
        <button
          onClick={logout}
          style={{
            padding: "0.5rem 1rem",
            backgroundColor: "#f44336",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      <div
        style={{
          backgroundColor: "white",
          borderRadius: "8px",
          padding: "1.5rem",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {user.picture && (
            <img
              src={user.picture}
              alt={user.name}
              style={{ width: "64px", height: "64px", borderRadius: "50%" }}
            />
          )}
          <div>
            <h2 style={{ margin: "0 0 0.25rem 0", color: "#333" }}>
              {user.name}
            </h2>
            <p style={{ margin: 0, color: "#666" }}>{user.email}</p>
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: "2rem",
          backgroundColor: "white",
          borderRadius: "8px",
          padding: "1.5rem",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        }}
      >
        <h3 style={{ color: "#333", marginTop: 0 }}>Authenticated</h3>
        <p style={{ color: "#666" }}>
          You are authenticated via Google OAuth 2.0 + OIDC. This dashboard is
          protected by JWT-based authentication.
        </p>
      </div>
    </div>
  );
}
