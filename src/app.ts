import express from "express";

import userRoutes from "./routes/user.routes.js";
import courseRoutes from "./routes/course.routes.js";
// import groupRoutes from "./routes/group.routes";
// import enrollmentRoutes from "./routes/enrollment.routes";
// import sessionRoutes from "./routes/session.routes";
// import attendanceRoutes from "./routes/attendance.routes";

const app = express();

// Global middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

// API routes
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/courses", courseRoutes);
// app.use("/api/v1/groups", groupRoutes);
// app.use("/api/v1/enrollments", enrollmentRoutes);
// app.use("/api/v1/sessions", sessionRoutes);
// app.use("/api/v1/attendance", attendanceRoutes);

// Not found
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

export default app;