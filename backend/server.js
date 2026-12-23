import "dotenv/config"
import express from "express"
import cors from "cors"
import { connectDB } from "./config/db.js"
import cookieParser from "cookie-parser";





connectDB();

const app = express();

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true,
    })
)

app.use(express.json());
app.use(cookieParser());

// routes

import authRoutes from "./routes/authRoutes.js"
import taskRoutes from "./routes/taskRoutes.js"

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

app.get("/api/health", (_, res) => res.json({ status: "OK"}));

if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server is running on http://localhost:${PORT}`));
}

export default app;