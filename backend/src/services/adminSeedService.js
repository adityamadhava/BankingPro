import bcrypt from "bcryptjs";
import User from "../models/User.js";

export async function ensureDefaultAdmin() {
  const email = (process.env.ADMIN_EMAIL || "admin@123.com").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "admin@123.in";
  const name = process.env.ADMIN_NAME || "System Admin";

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.findOneAndUpdate(
    { email },
    { name, email, passwordHash, role: "admin", is2FAEnabled: true },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`Admin user ensured: ${email}`);
}
