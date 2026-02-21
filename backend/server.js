import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "./models/User.js";
import Project from "./models/Project.js";
import Application from "./models/Application.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

console.log("JWT_SECRET:", process.env.JWT_SECRET);

// ================== MongoDB ==================

mongoose.connect("mongodb://127.0.0.1:27017/team-builder")
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log("MongoDB Error ❌", err));


// ================== AUTH MIDDLEWARE ==================

const authMiddleware = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.log("Token error:", err.message);
    return res.status(401).json({ error: "Invalid token" });
  }
};


// ================== TEST ==================

app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});


// ================== REGISTER ==================

app.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      skills: [],
    });

    await user.save();

    res.json({ message: "User registered successfully" });

  } catch (error) {
    res.status(500).json({ error: "Registration failed" });
  }
});


// ================== LOGIN ==================

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        email: user.email,
      }
    });

  } catch (error) {
    res.status(500).json({ error: "Login failed" });
  }
});


// ================== GET PROFILE DATA (NEW) ==================

app.get("/profile-data", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});


// ================== UPDATE PROFILE ==================

app.post("/profile", authMiddleware, async (req, res) => {
  try {
    const { skills } = req.body;

    const user = await User.findById(req.user.id);
    user.skills = skills;
    await user.save();

    res.json({ message: "Skills updated ✅" });

  } catch (error) {
    res.status(500).json({ error: "Failed to update profile" });
  }
});


// ================== CREATE PROJECT ==================

app.post("/project", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Only admin can create project" });
    }

    const { title, description, requiredSkills } = req.body;

    const project = new Project({
      title,
      description,
      requiredSkills,
      createdBy: req.user.id,
    });

    await project.save();
    res.json(project);

  } catch (error) {
    res.status(500).json({ error: "Failed to create project" });
  }
});


// ================== GET PROJECTS WITH MATCH ==================

app.get("/projects", authMiddleware, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("createdBy", "name role");

    if (req.user.role === "student") {
      const student = await User.findById(req.user.id);

      const updatedProjects = projects.map(project => {
        const studentSkills = student.skills || [];
        const requiredSkills = project.requiredSkills || [];

        const matchedSkills = requiredSkills.filter(skill =>
          studentSkills.includes(skill)
        );

        const matchPercentage =
          requiredSkills.length === 0
            ? 0
            : Math.round(
                (matchedSkills.length / requiredSkills.length) * 100
              );

        return {
          ...project.toObject(),
          matchPercentage,
          matchedSkills,
        };
      });

      return res.json(updatedProjects);
    }

    res.json(projects);

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});


// ================== APPLY ==================

app.post("/apply", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ error: "Only students can apply" });
    }

    const { projectId } = req.body;

    const existing = await Application.findOne({
      student: req.user.id,
      project: projectId,
    });

    if (existing) {
      return res.status(400).json({ error: "Already applied" });
    }

    const application = new Application({
      student: req.user.id,
      project: projectId,
    });

    await application.save();

    res.json({ message: "Applied successfully 🚀" });

  } catch (error) {
    res.status(500).json({ error: "Apply failed" });
  }
});


// ================== VIEW APPLICATIONS ==================

app.get("/applications/:projectId", authMiddleware, async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);

    const applications = await Application.find({ project: projectId })
      .populate("student", "name skills");

    const results = applications.map(app => {
      const studentSkills = app.student.skills || [];
      const requiredSkills = project.requiredSkills || [];

      const matchedSkills = requiredSkills.filter(skill =>
        studentSkills.includes(skill)
      );

      const matchPercentage =
        requiredSkills.length === 0
          ? 0
          : Math.round(
              (matchedSkills.length / requiredSkills.length) * 100
            );

      return {
        _id: app._id,
        student: app.student,
        matchPercentage,
        matchedSkills,
        status: app.status,
      };
    });

    res.json(results);

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch applications" });
  }
});


// ================== ACCEPT ==================

app.post("/accept", authMiddleware, async (req, res) => {
  try {
    const { applicationId } = req.body;

    const application = await Application.findById(applicationId);
    application.status = "accepted";
    await application.save();

    res.json({ message: "Student accepted ✅" });

  } catch (error) {
    res.status(500).json({ error: "Accept failed" });
  }
});


// ================== STUDENT ACCEPTED PROJECTS ==================

app.get("/student-projects", authMiddleware, async (req, res) => {
  try {
    const applications = await Application.find({
      student: req.user.id,
      status: "accepted",
    })
      .populate({
        path: "project",
        populate: { path: "createdBy", select: "name" },
      });

    res.json(applications);

  } catch (error) {
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});


// ================== SERVER ==================

app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});