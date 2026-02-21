import { useState, useEffect } from "react";
import axios from "../api/axios";

function AdminDashboard() {
  const [projectTitle, setProjectTitle] = useState("");
  const [description, setDescription] = useState("");
  const [requiredSkills, setRequiredSkills] = useState("");
  const [projects, setProjects] = useState([]);
  const [applications, setApplications] = useState({});
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (!storedUser || storedUser.role !== "admin") {
      return;
    }

    setUser(storedUser);
    fetchProjects();
  }, []);

  // ✅ Create Project
  const createProject = async () => {
    try {
      await axios.post("/project", {
        title: projectTitle,
        description,
        requiredSkills: requiredSkills.split(",").map(s => s.trim()),
      });

      alert("Project Created ✅");
      fetchProjects();
    } catch (err) {
      console.log(err.response?.data);
      alert("Failed to create project");
    }
  };

  // ✅ Fetch Projects
  const fetchProjects = async () => {
    try {
      const res = await axios.get("/projects");
      setProjects(res.data);
    } catch (err) {
      console.log(err.response?.data);
      alert("Unauthorized. Please login again.");
    }
  };

  // ✅ Fetch Applications
  const fetchApplications = async (projectId) => {
    try {
      const res = await axios.get(`/applications/${projectId}`);

      setApplications(prev => ({
        ...prev,
        [projectId]: res.data,
      }));
    } catch (err) {
      console.log(err.response?.data);
      alert("Unauthorized. Please login again.");
    }
  };

  // ✅ Accept Student
  const acceptStudent = async (applicationId, projectId) => {
    try {
      await axios.post("/accept", { applicationId });

      alert("Student Accepted ✅");
      fetchApplications(projectId);
    } catch (err) {
      console.log(err.response?.data);
      alert("Accept failed");
    }
  };

  if (!user) {
    return <h3>Please login as Admin</h3>;
  }

  return (
    <div className="card">
      <h2>Welcome, {user.name} (Admin)</h2>

      <div className="section-title">Create Project</div>

      <input
        placeholder="Project Title"
        onChange={(e) => setProjectTitle(e.target.value)}
      />

      <input
        placeholder="Description"
        onChange={(e) => setDescription(e.target.value)}
      />

      <input
        placeholder="React, Backend, UI"
        onChange={(e) => setRequiredSkills(e.target.value)}
      />

      <button onClick={createProject}>Create Project</button>

      <hr />

      <h3>Your Projects</h3>

      {projects.length === 0 ? (
        <p>No projects found</p>
      ) : (
        projects.map((project) => (
          <div key={project._id} className="project-card">
            <h4>{project.title}</h4>

            <button onClick={() => fetchApplications(project._id)}>
              View Applicants
            </button>

            {applications[project._id] && (
              <div style={{ marginTop: 10 }}>
                {applications[project._id].length === 0 ? (
                  <p>No applicants yet</p>
                ) : (
                  applications[project._id].map((app) => (
                    <div key={app._id} className="applicant-card">
                      <p><strong>Name:</strong> {app.student.name}</p>

                      <p>
                        <strong>Skills:</strong>{" "}
                        {app.student.skills.join(", ")}
                      </p>

                      <p>
                        <strong>Match:</strong>{" "}
                        {app.matchPercentage}%
                      </p>

                      <p>
                        <strong>Matched Skills:</strong>{" "}
                        {app.matchedSkills.length > 0
                          ? app.matchedSkills.join(", ")
                          : "None"}
                      </p>

                      {app.status !== "accepted" ? (
                        <button
                          onClick={() =>
                            acceptStudent(app._id, project._id)
                          }
                        >
                          Accept
                        </button>
                      ) : (
                        <p style={{ color: "green" }}>
                          Accepted ✅
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default AdminDashboard;