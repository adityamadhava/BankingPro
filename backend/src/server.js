import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import accountRoutes from "./routes/accounts.js";
import transferRoutes from "./routes/transfers.js";
import transactionRoutes from "./routes/transactions.js";
import adminRoutes from "./routes/admin.js";
import { ensureDefaultAdmin } from "./services/adminSeedService.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/transfers", transferRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/admin", adminRoutes);

const port = Number(process.env.PORT || 5000);
connectDB()
  .then(() => {
    return ensureDefaultAdmin();
  })
  .then(() => {
    app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));
  })
  .catch((err) => {
    console.error("Startup failed:", err.message);
    process.exit(1);
  });
