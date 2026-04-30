import express from "express";
import mongoose from "mongoose";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import { authRequired } from "../middleware/auth.js";
import { evaluateFraud } from "../services/fraudService.js";
import { generateOtp, verifyOtp } from "../services/otpService.js";

const router = express.Router();
const HIGH_VALUE = Number(process.env.HIGH_VALUE_TRANSFER || 50000);

router.post("/initiate", authRequired, async (req, res) => {
  const { fromAccountId, toAccountId, amount } = req.body;
  if (!fromAccountId || !toAccountId || amount <= 0) return res.status(400).json({ message: "Invalid input" });

  const from = await Account.findById(fromAccountId);
  const to = await Account.findById(toAccountId);
  if (!from || !to) return res.status(404).json({ message: "Account not found" });
  if (from.status !== "active" || to.status !== "active") return res.status(423).json({ message: "Account frozen/under review" });
  if (String(from.userId) !== req.user.userId) return res.status(403).json({ message: "Not your account" });
  if (from.balance < amount) return res.status(400).json({ message: "Insufficient balance" });

  const { flags, riskScore } = await evaluateFraud({ fromAccountId, amount });
  const tx = await Transaction.create({
    fromAccountId,
    toAccountId,
    amount,
    status: flags.length ? "flagged" : "pending",
    flags
  });

  if (amount >= HIGH_VALUE) {
    const otp = await generateOtp({ userId: req.user.userId, purpose: "transfer", contextRef: tx._id.toString() });
    console.log(`[LOCAL OTP][transfer] tx=${tx._id}: ${otp}`);
    return res.status(202).json({
      transactionId: tx._id,
      requiresOtp: true,
      riskScore,
      flags,
      otp: process.env.NODE_ENV !== "production" ? otp : undefined
    });
  }

  return res.status(202).json({ transactionId: tx._id, requiresOtp: false, riskScore, flags });
});

router.post("/confirm", authRequired, async (req, res) => {
  const { transactionId, otp } = req.body;
  const tx = await Transaction.findById(transactionId);
  if (!tx) return res.status(404).json({ message: "Transaction not found" });

  if (tx.amount >= HIGH_VALUE) {
    const ok = await verifyOtp({
      userId: req.user.userId,
      purpose: "transfer",
      code: otp,
      contextRef: tx._id.toString()
    });
    if (!ok) return res.status(401).json({ message: "Invalid or expired OTP" });
    tx.otpVerified = true;
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const from = await Account.findById(tx.fromAccountId).session(session);
      const to = await Account.findById(tx.toAccountId).session(session);

      if (!from || !to) throw new Error("Account missing");
      if (from.status !== "active" || to.status !== "active") throw new Error("Account unavailable");
      if (from.balance < tx.amount) throw new Error("Insufficient balance");

      from.balance -= tx.amount;
      to.balance += tx.amount;
      tx.status = "completed";

      await from.save({ session });
      await to.save({ session });
      await tx.save({ session });
    });
    return res.json({ message: "Transfer completed", transactionId: tx._id });
  } catch (e) {
    tx.status = "failed";
    await tx.save();
    return res.status(400).json({ message: e.message || "Transfer failed" });
  } finally {
    await session.endSession();
  }
});

export default router;
