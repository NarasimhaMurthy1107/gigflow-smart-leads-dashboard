import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/authRoutes";
import testRoutes from "./routes/testRoutes";
import leadRoutes from "./routes/leadRoutes";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());

app.use(cookieParser());

app.get("/", (_req, res) => {
  res.send("API Running");
});

app.use("/api/auth", authRoutes);

app.use("/api/test", testRoutes);

app.use("/api/leads", leadRoutes);

export default app;