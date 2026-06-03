import { useState } from "react";
import Layout from "../../components/Layout";
import SearchFilter from "../../components/SearchFilter";

const initialLogs = [
  {
    id: 1,
    action: "Document Verified",
    user: "Institute A",
    role: "Institute",
    target: "Alice Johnson - B.Tech Degree",
    hash: "0000a1b2c3d4e5f6789abcdef0123456789abcdef0123456789abcdef0123456",
    timestamp: "2025-04-14T10:30:00Z",
  },
  {
    id: 2,
    action: "Student Registered",
    user: "John Doe",
    role: "Student",
    target: "Account Creation",
    hash: "—",
    timestamp: "2025-04-14T09:45:00Z",
  },
  {
    id: 3,
    action: "Block Mined",
    user: "System",
    role: "Blockchain",
    target: "Block #42",
    hash: "0000c4d5e6f7a8b9012abcdef5678901234abcdef5678901234abcdef5678901",
    timestamp: "2025-04-14T08:20:00Z",
  },
  {
    id: 4,
    action: "Staff Added",
    user: "Admin",
    role: "Admin",
    target: "institute2@edu.com",
    hash: "—",
    timestamp: "2025-04-13T16:10:00Z",
  },
  {
    id: 5,
    action: "Document Rejected",
    user: "Institute B",
    role: "Institute",
    target: "David Kim - Diploma",
    hash: "0000d5e6f7a8b9c0123abcdef6789012345abcdef6789012345abcdef6789012",
    timestamp: "2025-04-13T14:00:00Z",
  },
  {
    id: 6,
    action: "Record Shared",
    user: "Institute A",
    role: "Institute",
    target: "Mark Smith - Internship Letter",
    hash: "0000b2c3d4e5f6a7890abcdef1234567890abcdef1234567890abcdef1234567",
    timestamp: "2025-04-12T11:30:00Z",
  },
];

export default function Logs() {
  const [logs] = useState(initialLogs);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.user.toLowerCase().includes(search.toLowerCase()) ||
      log.target.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" ? true : log.role.toLowerCase() === filter;
    return matchesSearch && matchesFilter;
  });

  const getActionBadge = (action) => {
    if (action.includes("Verified"))
      return (
        <span className="badge badge-verified">
          <span className="badge-dot"></span> Verified
        </span>
      );
    if (action.includes("Rejected"))
      return (
        <span className="badge badge-rejected">
          <span className="badge-dot"></span> Rejected
        </span>
      );
    if (action.includes("Mined"))
      return (
        <span className="badge badge-pending">
          <span className="badge-dot"></span> Mined
        </span>
      );
    return (
      <span className="badge" style={{ background: "#e5e7eb", color: "#374151" }}>
        <span className="badge-dot" style={{ background: "#6b7280" }}></span> {action}
      </span>
    );
  };

  return (
    <Layout role="admin">
      <h2 style={{ margin: "0 0 8px", fontSize: 24 }}>Blockchain & System Logs</h2>
      <p style={{ color: "var(--gray)", margin: "0 0 24px" }}>
        Monitor all blockchain transactions, verifications, and system activities in real-time.
      </p>

      <SearchFilter
        placeholder="Search by action, user, or target..."
        filterPlaceholder="Filter by role"
        filterOptions={[
          { value: "student", label: "Student" },
          { value: "institute", label: "Institute" },
          { value: "admin", label: "Admin" },
          { value: "blockchain", label: "Blockchain" },
        ]}
        onSearch={setSearch}
        onFilter={setFilter}
      />

      <div className="table-wrapper" style={{ marginTop: 24 }}>
        <table>
          <thead>
            <tr>
              <th>Action</th>
              <th>User</th>
              <th>Role</th>
              <th>Target</th>
              <th>Block Hash</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center" }}>
                  <div className="empty-state" style={{ padding: 32 }}>
                    <div className="icon">📂</div>
                    <p>No logs found.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td>{getActionBadge(log.action)}</td>
                  <td style={{ fontWeight: 500 }}>{log.user}</td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        background:
                          log.role === "Admin"
                            ? "#dbeafe"
                            : log.role === "Blockchain"
                            ? "#f3e8ff"
                            : "#f3f4f6",
                        color:
                          log.role === "Admin"
                            ? "#1e40af"
                            : log.role === "Blockchain"
                            ? "#6b21a8"
                            : "#374151",
                      }}
                    >
                      {log.role}
                    </span>
                  </td>
                  <td>{log.target}</td>
                  <td>
                    {log.hash !== "—" ? (
                      <span className="hash">{log.hash.slice(0, 16)}...</span>
                    ) : (
                      <span style={{ color: "var(--gray)" }}>—</span>
                    )}
                  </td>
                  <td>{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

