import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    refreshToken: { type: String, required: true },
    device: { type: String, default: "Unknown Device" },
    ip: { type: String, default: "Unknown IP" },
    loginAt: { type: Date, default: Date.now },
    logoutAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    sessions: [sessionSchema],
    lastLoginAt: { type: Date, default: null },
    lastLogoutAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);