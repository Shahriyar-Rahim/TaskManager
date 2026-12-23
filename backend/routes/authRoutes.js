import { Router } from "express";
import {
  register,
  login,
  refresh,
  logout,
  logoutAllDevices,
  logoutSessionById,
  getSessions,
  deleteAccount,
  getMe,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);

router.get("/me", protect, getMe);
router.get("/sessions", protect, getSessions);
router.post("/logout-all", protect, logoutAllDevices);
router.delete("/sessions/:sessionId", protect, logoutSessionById);
router.delete("/account", protect, deleteAccount);

export default router;