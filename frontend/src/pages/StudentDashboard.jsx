import { useState, useEffect } from "react";
import axios from "../api/axios";

function StudentDashboard() {
  const [skills, setSkills] = useState("");
  const [acceptedProjects, setAcceptedProjects] = useState([]);
  const [user, setUser] = useState(null);

  // ================== LOAD USER + SKILLS ==================
  useEffect(() => {
    const loadData = async () => {
      try {
        const storedUser = JSON.parse(localStorage.getItem("user"));
        setUser(storedUser);

        // 🔥 FETCH PROFILE DATA
        const profileRes = await axios.get("/profile-data");

        if (profileRes.data.skills && profileRes.data.skills.length > 0) {
          setSkills(profileRes.data.skills.join(", "));
        } else {
          setSkills("");
        }

      } catch (err) {
        console.log("Profile fetch error:", err);
      }
    };

    loadData();
    fetchAcceptedProjects();
  }, []);

  // ================== FETCH ACCEPTED PROJECTS ==================
  const fetchAcceptedProjects = async () => {
    try {
      const res = await axios.get("/student-projects");
      setAcceptedProjects(res.data);
    } catch (err) {
      console.log("Accepted projects error:", err);
    }
  };

  // ================== SAVE SKILLS ==================
  const saveSkills = async () => {
    try {
      await axios.post("/profile", {
        skills: skills
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s !== ""),
      });

      alert("Skills updated ✅");
    } catch (err) {
      alert("Failed to update skills");
    }
  };

  return (
    <div className="card">
      <h2>Welcome, {user?.name}</h2>

      <div className="section-title">Update Skills</div>

      <input
        value={skills}
        placeholder="React, Node, MongoDB"
        onChange={(e) => setSkills(e.target.value)}
      />

      <button onClick={saveSkills}>Save Skills</button>

      <hr />

      <h3>Accepted Projects</h3>

      {acceptedProjects.length === 0 ? (
        <p>No accepted projects yet</p>
      ) : (
        acceptedProjects.map((app) => (
          <div key={app._id} className="project-card">
            <h4>{app.project.title}</h4>
            <p>{app.project.description}</p>
            <p><strong>Admin:</strong> {app.project.createdBy.name}</p>
            <p style={{ color: "green" }}>
              <strong>Status:</strong> Accepted ✅
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default StudentDashboard;