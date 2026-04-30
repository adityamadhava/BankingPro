import mongoose from "mongoose";

const accountSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    accountNumber: { type: String, required: true, unique: true, index: true },
    type: { type: String, enum: ["savings", "current"], required: true },
    balance: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ["active", "frozen", "under_review"], default: "active" }
  },
  { timestamps: true }
);

export default mongoose.model("Account", accountSchema);
