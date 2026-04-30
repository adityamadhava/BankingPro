import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    fromAccountId: { type: mongoose.Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    toAccountId: { type: mongoose.Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    amount: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ["pending", "completed", "failed", "flagged"], default: "pending" },
    flags: [{ type: String }],
    otpVerified: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", transactionSchema);
