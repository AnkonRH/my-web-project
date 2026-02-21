import { useEffect, useState } from "react";
import axios from "../api/axios";

function Projects() {
  const [projects, setProjects] = useState([]);
  const [user, setUser] = useState(null);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser(storedUser);
    }

    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const res = await axios.get("http://localhost:5000/projects", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setProjects(res.data);
  };

  const applyToProject = async (projectId) => {
    try {
      await axios.post(
        "http://localhost:5000/apply",
        { projectId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Applied Successfully 🚀");
    } catch (err) {
      alert(err.response?.data?.error || "Apply failed");
    }
  };

  return (
    <div>
      <h2>All Projects</h2>

      {projects.map((project) => (
        <div key={project._id} className="project-card">
          <h3>{project.title}</h3>

          <p><strong>Description:</strong> {project.description}</p>

          <p>
            <strong>Required Skills:</strong>{" "}
            {project.requiredSkills.join(", ")}
          </p>

          <p>
            <strong>Created By:</strong>{" "}
            {project.createdBy?.name || "Unknown"}
          </p>

          {/* 🔥 Match Info */}
          {user?.role === "student" && (
            <>
              <p>
                <strong>Match:</strong>{" "}
                {project.matchPercentage ?? 0}%
              </p>

              <p>
                <strong>Matched Skills:</strong>{" "}
                {project.matchedSkills?.length > 0
                  ? project.matchedSkills.join(", ")
                  : "None"}
              </p>

              <button onClick={() => applyToProject(project._id)}>
                Apply
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default Projects;