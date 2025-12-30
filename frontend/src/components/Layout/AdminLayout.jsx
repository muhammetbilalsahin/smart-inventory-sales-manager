import Sidebar from "./Sidebar";

export default function AdminLayout({ children }) {
  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <main
        style={{
          flex: 1,
          padding: 24,
          background: "#f1f5f9",
          minHeight: "100vh",
        }}
      >
        {children}
      </main>
    </div>
  );
}
