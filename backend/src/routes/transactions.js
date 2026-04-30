import express from "express";
import Account from "../models/Account.js";
import Transaction from "../models/Transaction.js";
import { authRequired } from "../middleware/auth.js";

const router = express.Router();

router.get("/", authRequired, async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 10);
  const skip = (page - 1) * limit;

  const accounts = await Account.find({ userId: req.user.userId }, { _id: 1 });
  const ids = accounts.map((a) => a._id);

  const query = { $or: [{ fromAccountId: { $in: ids } }, { toAccountId: { $in: ids } }] };
  const [items, total] = await Promise.all([
    Transaction.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Transaction.countDocuments(query)
  ]);

  return res.json({ page, limit, total, items });
});

export default router;
