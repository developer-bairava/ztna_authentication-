import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { config } from "./config/index.js";
import { initGoogleOAuth } from "./services/google-oauth.js";
import { authRequired } from "./middleware/auth.js";
import { csrfProtection } from "./middleware/csrf.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/user.js";

const app = express();

// Middleware
app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "X-CSRF-Token"],
  })
);
app.use(cookieParser());
app.use(express.json());

// Public routes
app.use("/api/auth", authRoutes);

// Protected routes
app.use("/api", authRequired, csrfProtection, userRoutes);

// Start
async function start() {
  try {
    await initGoogleOAuth();
    console.log("Google OAuth initialized");

    app.listen(Number(config.port), () => {
      console.log(`Server running on http://localhost:${config.port}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
}

start();
