import { useState, useEffect } from "react";
import Layout from "../../components/Layout";
import api from "../../utils/api";

const demoStudents = [
  {
    _id: "1",
    name: "Alice Johnson",
    rollNo: "CS2023001",
    course: "B.Tech CS",
    marks: 89,
  },
  {
    _id: "2",
    name: "Mark Smith",
    rollNo: "IT2023007",
    course: "B.Tech IT",
    marks: 76,
  },
  {
    _id: "3",
    name: "Sophia Lee",
    rollNo: "AI2023012",
    course: "B.Tech AI",
    marks: 92,
  },
];

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [form, setForm] = useState({
    name: "",
    rollNo: "",
    course: "",
    marks: "",
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const data = await api.getStudents();

      if (Array.isArray(data) && data.length > 0) {
        setStudents(data);
      } else {
        setStudents(demoStudents);
      }
    } catch (error) {
      console.error(error);

      // fallback demo data
      setStudents(demoStudents);
    } finally {
      setLoading(false);
    }
  };

  const addStudent = async () => {
    if (
      !form.name ||
      !form.rollNo ||
      !form.course ||
      !form.marks
    ) {
      alert("Please fill all fields");
      return;
    }

    const newStudent = {
      _id: Date.now().toString(),
      ...form,
      marks: Number(form.marks),
    };

    setStudents((prev) => [
      newStudent,
      ...prev,
    ]);

    setForm({
      name: "",
      rollNo: "",
      course: "",
      marks: "",
    });
  };

  const deleteStudent = (id) => {
    setStudents((prev) =>
      prev.filter((s) => s._id !== id)
    );
  };

  const filteredStudents = students.filter(
    (student) => {
      const matchesSearch =
        student.name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        student.rollNo
          .toLowerCase()
          .includes(search.toLowerCase());

      if (filter === "topper") {
        return (
          matchesSearch &&
          student.marks >= 85
        );
      }

      if (filter === "average") {
        return (
          matchesSearch &&
          student.marks >= 60 &&
          student.marks < 85
        );
      }

      if (filter === "low") {
        return (
          matchesSearch &&
          student.marks < 60
        );
      }

      return matchesSearch;
    }
  );

  return (
    <Layout role="institute">
      <h2
        style={{
          marginBottom: 8,
          fontSize: 28,
        }}
      >
        Student Data Management
      </h2>

      <p
        style={{
          color: "#666",
          marginBottom: 30,
        }}
      >
        Add, edit, delete, and manage
        student academic records.
      </p>

      {/* FORM */}
      <div
        className="card"
        style={{
          padding: 24,
          marginBottom: 30,
        }}
      >
        <h3 style={{ marginBottom: 20 }}>
          Add New Student
        </h3>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(220px,1fr))",
            gap: 16,
          }}
        >
          <input
            className="form-input"
            placeholder="Full Name"
            value={form.name}
            onChange={(e) =>
              setForm({
                ...form,
                name: e.target.value,
              })
            }
          />

          <input
            className="form-input"
            placeholder="Roll No"
            value={form.rollNo}
            onChange={(e) =>
              setForm({
                ...form,
                rollNo: e.target.value,
              })
            }
          />

          <input
            className="form-input"
            placeholder="Course"
            value={form.course}
            onChange={(e) =>
              setForm({
                ...form,
                course: e.target.value,
              })
            }
          />

          <input
            className="form-input"
            type="number"
            placeholder="Marks"
            value={form.marks}
            onChange={(e) =>
              setForm({
                ...form,
                marks: e.target.value,
              })
            }
          />
        </div>

        <button
          className="btn btn-primary"
          style={{
            marginTop: 20,
          }}
          onClick={addStudent}
        >
          Add Student
        </button>
      </div>

      {/* SEARCH */}
      <div
        style={{
          display: "flex",
          gap: 16,
          marginBottom: 24,
          flexWrap: "wrap",
        }}
      >
        <input
          className="form-input"
          placeholder="🔍 Search by name or roll no..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          style={{
            flex: 1,
            minWidth: 250,
          }}
        />

        <select
          className="form-input"
          value={filter}
          onChange={(e) =>
            setFilter(e.target.value)
          }
          style={{
            width: 220,
          }}
        >
          <option value="all">
            All Students
          </option>
          <option value="topper">
            Top Performers
          </option>
          <option value="average">
            Average
          </option>
          <option value="low">
            Needs Improvement
          </option>
        </select>
      </div>

      {/* TABLE */}
      {loading ? (
        <div
          style={{
            textAlign: "center",
            padding: 80,
          }}
        >
          <h3>Loading students...</h3>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div
          className="card"
          style={{
            padding: 50,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 50,
              marginBottom: 20,
            }}
          >
            📚
          </div>

          <h3>No Students Found</h3>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll No</th>
                <th>Course</th>
                <th>Marks</th>
                <th>Performance</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map(
                (student) => (
                  <tr key={student._id}>
                    <td>
                      {student.name}
                    </td>

                    <td>
                      {student.rollNo}
                    </td>

                    <td>
                      {student.course}
                    </td>

                    <td>
                      {student.marks}%
                    </td>

                    <td>
                      {student.marks >=
                      85 ? (
                        <span
                          style={{
                            color:
                              "#16a34a",
                            fontWeight: 600,
                          }}
                        >
                          Excellent
                        </span>
                      ) : student.marks >=
                        60 ? (
                        <span
                          style={{
                            color:
                              "#2563eb",
                            fontWeight: 600,
                          }}
                        >
                          Good
                        </span>
                      ) : (
                        <span
                          style={{
                            color:
                              "#dc2626",
                            fontWeight: 600,
                          }}
                        >
                          Average
                        </span>
                      )}
                    </td>

                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() =>
                          deleteStudent(
                            student._id
                          )
                        }
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}