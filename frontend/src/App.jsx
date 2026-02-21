import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Projects from "./pages/Projects";
import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";

function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const updateUser = () => {
      const storedUser = localStorage.getItem("user");
      setUser(storedUser ? JSON.parse(storedUser) : null);
    };

    updateUser();

    window.addEventListener("storage", updateUser);
    return () => window.removeEventListener("storage", updateUser);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <>
      <div className="navbar">
        <h2>TeamBuilder</h2>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/projects">Projects</Link>

          {!user && (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}

          {user && (
            <>
              {user.role === "student" && (
                <Link to="/student">Dashboard</Link>
              )}
              {user.role === "admin" && (
                <Link to="/admin">Dashboard</Link>
              )}
              <button
                onClick={logout}
                style={{
                  marginLeft: "20px",
                  background: "#ef4444",
                  color: "white",
                }}
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>

      <div className="container">
        <Routes>
          <Route path="/" element={<h2>Welcome to Team Builder Platform</h2>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </>
  );
}

export default App;