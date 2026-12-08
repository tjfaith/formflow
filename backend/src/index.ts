import { prisma } from "./config/database";
import express, { Request, Response } from "express";
import formsRoutes from "./routes/forms.routes";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

dotenv.config();

const app = express();

const PORT: number = Number(process.env.PORT) || 5000;
const APP_VERSION = process.env.APP_VERSION || "development";

// Security middleware
app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());

// Root endpoint
app.get("/", (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Welcome to FormFlow API",
    version: APP_VERSION,
  });
});

// Health check
app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "FormFlow API is healthy",
    service: "backend",
    version: APP_VERSION,
    timestamp: new Date().toISOString(),
  });
});


app.get("/api/db-check", async (_req: Request, res: Response) => {
  try {
    const formCount = await prisma.form.count();

    res.status(200).json({
      success: true,
      message: "Database connection successful",
      database: "PostgreSQL",
      version: APP_VERSION,
      totalForms: formCount,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.use("/api/forms", formsRoutes);

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`FormFlow API running on port ${PORT}`);
});
