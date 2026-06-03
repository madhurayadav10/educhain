import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import SearchFilter from "../../components/SearchFilter";
import { useNotification } from "../../components/Notification";
import api from "../../utils/api";

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const { notify } = useNotification();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await api.apiRequest("/admin/students", {
        headers: { Authorization: `Bearer ${localStorage.getItem("educhain_token")}` }
      });
      setStudents(data);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === "all" ? true :
      filter === "strong" ? s.marks >= 85 :
      filter === "average" ? s.marks >= 60 && s.marks < 85 :
      s.marks < 60;
    return matchesSearch && matchesFilter;
  });

  const getPerformanceBadge = (marks) => {
    if (marks >= 85) return <span className="badge badge-success">Strong</span>;
    if (marks >= 60) return <span className="badge badge-warning">Average</span>;
    return <span className="badge badge-danger">Weak</span>;
  };

  return (
    <Layout role="admin">
      <h2>All Students</h2>
      <SearchFilter onSearch={setSearch} onFilter={setFilter} filterOptions={[
        { value: "all", label: "All" },
        { value: "strong", label: "Strong" },
        { value: "average", label: "Average" },
        { value: "weak", label: "Weak" },
      ]} />

      {loading ? (
        <div>Loading...</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Roll No</th>
              <th>Course</th>
              <th>Marks</th>
              <th>Added By</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((s) => (
              <tr key={s._id}>
                <td>{s.name}</td>
                <td>{s.rollNo}</td>
                <td>{s.course}</td>
                <td>{s.marks}% {getPerformanceBadge(s.marks)}</td>
                <td>{s.addedBy?.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Layout>
  );
}

