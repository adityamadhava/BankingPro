import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { generateOtp, verifyOtp } from "../services/otpService.js";
import { sendLoginOtpEmail } from "../services/mailService.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ message: "Email already used" });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role: role === "admin" ? "admin" : "user" });
    return res.status(201).json({ id: user._id, email: user.email, role: user.role });
  } catch {
    return res.status(500).json({ message: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  if (!user.is2FAEnabled) {
    const token = jwt.sign({ userId: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
    return res.json({ token });
  }

  const otp = await generateOtp({ userId: user._id, purpose: "login" });
  try {
    await sendLoginOtpEmail({ toEmail: email, otpCode: otp });
  } catch (error) {
    return res.status(500).json({ message: `Failed to send OTP email: ${error.message}` });
  }

  return res.json({ message: "OTP sent to your email" });
});

router.post("/verify-otp", async (req, res) => {
  const { email, code } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ message: "User not found" });

  const valid = await verifyOtp({ userId: user._id, purpose: "login", code });
  if (!valid) return res.status(401).json({ message: "Invalid or expired OTP" });

  const token = jwt.sign({ userId: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
  return res.json({ token });
});

export default router;
