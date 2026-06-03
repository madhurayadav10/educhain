import Layout from "../../components/Layout";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../../utils/api";
import { useNotification } from "../../components/Notification";

const dummyStudents = [
  {
    _id: "dummy_s1",
    name: "Alice Johnson",
    rollNo: "CS2023001",
    course: "B.Tech CS",
    marks: 85,
  },
  {
    _id: "dummy_s2",
    name: "Mark Smith",
    rollNo: "CS2023002",
    course: "B.Tech IT",
    marks: 72,
  },
  {
    _id: "dummy_s3",
    name: "Sarah Lee",
    rollNo: "CS2023003",
    course: "B.Tech AI",
    marks: 91,
  },
];

export default function Dashboard() {

  const nav = useNavigate();

  const [students, setStudents] = useState([]);

  const [documents, setDocuments] = useState([]);

  const [stats, setStats] = useState({
    totalStudents: 0,
  });

  const [loading, setLoading] = useState(true);

  const { notify } = useNotification();

  useEffect(() => {
    fetchData();
    
    // Polling for real-time updates (every 10 seconds)
    const interval = setInterval(() => {
      fetchData();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {

    try {

      setLoading(true);

      const token = localStorage.getItem(
        "educhain_token"
      );

      // If token missing → dummy data
      if (!token) {

        setStudents(dummyStudents);

        setStats({
          totalStudents: dummyStudents.length,
        });

        setLoading(false);

        return;
      }

      // Fetch students
      const studentsData = await api.getStudents();

      // Fetch institute documents
      const instituteName =
        localStorage.getItem("instituteName");

      const docsResponse = await fetch(
        `http://localhost:5000/api/documents/institute-documents/${instituteName}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("educhain_token")}`,
          },
        }
      );

      const docsData = await docsResponse.json();

      if (docsData.success) {
        setDocuments(docsData.documents || []);
      }

      // Students fallback
      const list =
        Array.isArray(studentsData) &&
        studentsData.length
          ? studentsData
          : dummyStudents;

      setStudents(list);

      setStats({
        totalStudents: list.length,
      });

    } catch (error) {

      console.log(error);

      notify?.(
        error.message ||
          "Failed to load institute dashboard",
        "error"
      );

      setStudents(dummyStudents);

      setStats({
        totalStudents: dummyStudents.length,
      });

    } finally {

      setLoading(false);

    }
  };

  if (loading) {

    return (
      <Layout role="institute">

        <div
          style={{
            textAlign: "center",
            padding: 64,
          }}
        >
          <div
            style={{
              fontSize: 48,
              marginBottom: 16,
            }}
          >
            📊
          </div>

          <p>Loading dashboard...</p>

        </div>

      </Layout>
    );
  }

  return (

    <Layout role="institute">

      <h2
        style={{
          margin: "0 0 8px",
          fontSize: 24,
        }}
      >
        Institute Dashboard
      </h2>

      <p
        style={{
          color: "var(--gray)",
          margin: "0 0 24px",
        }}
      >
        Manage student submissions,
        verify documents, and share
        verified records.
      </p>

      {/* STATS */}

      <div className="stats-grid">

        <div className="stat-card">
          <h5>Total Students</h5>

          <p className="value">
            {stats.totalStudents}
          </p>
        </div>

        <div className="stat-card">
          <h5>Strong Performers</h5>

          <p
            className="value"
            style={{
              color: "var(--success)",
            }}
          >
            {
              students.filter(
                (s) => s.marks >= 85
              ).length
            }
          </p>
        </div>

        <div className="stat-card">
          <h5>Pending Review</h5>

          <p
            className="value"
            style={{
              color: "var(--warning)",
            }}
          >
            {
              students.filter(
                (s) =>
                  s.marks >= 60 &&
                  s.marks < 85
              ).length
            }
          </p>
        </div>

        <div className="stat-card">
          <h5>Needs Attention</h5>

          <p
            className="value"
            style={{
              color: "var(--danger)",
            }}
          >
            {
              students.filter(
                (s) => s.marks < 60
              ).length
            }
          </p>
        </div>

      </div>

      {/* QUICK ACTIONS */}

      <h3
        style={{
          fontSize: 18,
          margin: "32px 0 16px",
        }}
      >
        Quick Actions
      </h3>

      <div className="card-grid">

        <div
          className="action-card"
          onClick={() =>
            nav("/institute/verify")
          }
        >
          <div className="icon">
            🔍
          </div>

          <h4>Verify Documents</h4>

          <p>
            Review and verify student
            submissions
          </p>
        </div>

        <div
          className="action-card"
          onClick={() =>
            nav("/institute/share")
          }
        >
          <div className="icon">
            📤
          </div>

          <h4>Share Documents</h4>

          <p>
            Share verified records with
            organizations
          </p>
        </div>

      </div>

      {/* RECENT STUDENTS */}

      <h3
        style={{
          fontSize: 18,
          margin: "32px 0 16px",
        }}
      >
        Recent Students
      </h3>

      <div className="table-wrapper">

        <table>

          <thead>

            <tr>
              <th>Student</th>
              <th>Course</th>
              <th>Marks</th>
              <th>Performance</th>
            </tr>

          </thead>

          <tbody>

            {students
              .slice(0, 3)
              .map((student) => (

                <tr
                  key={
                    student._id ||
                    student.id
                  }
                >

                  <td
                    style={{
                      fontWeight: 500,
                    }}
                  >
                    {student.name}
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

                      <span className="badge badge-verified">

                        <span className="badge-dot"></span>

                        Strong

                      </span>

                    ) : student.marks >=
                      60 ? (

                      <span className="badge badge-pending">

                        <span className="badge-dot"></span>

                        Average

                      </span>

                    ) : (

                      <span className="badge badge-rejected">

                        <span className="badge-dot"></span>

                        Weak

                      </span>

                    )}

                  </td>

                </tr>

              ))}

            {students.length === 0 && (

              <tr>

                <td
                  colSpan={4}
                  style={{
                    textAlign: "center",
                    padding: 32,
                  }}
                >

                  <div className="empty-state">

                    <div className="icon">
                      👥
                    </div>

                    <p>
                      No students yet.
                      Add your first
                      student!
                    </p>

                  </div>

                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

      {/* SHARED DOCUMENTS */}

      <h3
        style={{
          fontSize: 18,
          margin: "32px 0 16px",
        }}
      >
        Shared Documents
      </h3>

      <div className="table-wrapper">

        <table>

          <thead>

            <tr>
              <th>Student</th>
              <th>Course</th>
              <th>Status</th>
              <th>Document</th>
            </tr>

          </thead>

          <tbody>

            {documents.map((doc) => (

              <tr key={doc._id}>

                <td>
                  {doc.studentName}
                </td>

                <td>
                  {doc.course}
                </td>

                <td>
                  {doc.status}
                </td>

                <td>

                  <a
                    href={`http://localhost:5000/${doc.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      color: "blue",
                      textDecoration:
                        "underline",
                    }}
                  >
                    View Document
                  </a>

                </td>

              </tr>

            ))}

            {documents.length === 0 && (

              <tr>

                <td
                  colSpan={4}
                  style={{
                    textAlign: "center",
                    padding: 20,
                  }}
                >
                  No shared documents
                  found
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

    </Layout>

  );
}