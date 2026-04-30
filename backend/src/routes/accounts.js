import express from "express";
import Account from "../models/Account.js";
import { authRequired } from "../middleware/auth.js";

const router = express.Router();

function makeAccountNumber() {
  return `AC${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

router.post("/open", authRequired, async (req, res) => {
  const { type, initialBalance = 0 } = req.body;
  if (!["savings", "current"].includes(type)) return res.status(400).json({ message: "Invalid account type" });

  const account = await Account.create({
    userId: req.user.userId,
    accountNumber: makeAccountNumber(),
    type,
    balance: initialBalance
  });
  return res.status(201).json(account);
});

router.get("/me", authRequired, async (req, res) => {
  const accounts = await Account.find({ userId: req.user.userId }).sort({ createdAt: -1 });
  return res.json(accounts);
});

export default router;
