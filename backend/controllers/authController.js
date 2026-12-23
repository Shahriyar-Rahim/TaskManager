import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Task from "../models/Task.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  refreshCookieOptions,
} from "../utils/generateTokens.js";

const MAX_ACTIVE_DEVICES = 3;

const getDeviceInfo = (req) => ({
  device: req.headers["user-agent"] || "Unknown Device",
  ip:
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket?.remoteAddress ||
    "Unknown IP",
});

const createSessionAndIssueTokens = async (user, req, res) => {
  const activeSessions = user.sessions.filter((s) => s.isActive);

  if (activeSessions.length >= MAX_ACTIVE_DEVICES) {
    activeSessions.sort((a, b) => new Date(a.loginAt) - new Date(b.loginAt));
    const oldest = activeSessions[0];
    oldest.isActive = false;
    oldest.logoutAt = new Date();
  }

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  const { device, ip } = getDeviceInfo(req);
  const now = new Date();

  user.sessions.push({
    refreshToken: hashToken(refreshToken),
    device,
    ip,
    loginAt: now,
    isActive: true,
  });
  user.lastLoginAt = now;

  if (user.sessions.length > 20) {
    user.sessions = user.sessions.slice(-20);
  }

  await user.save();
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
  return accessToken;
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt,
  lastLogoutAt: user.lastLogoutAt,
  activeDeviceCount: user.sessions.filter((s) => s.isActive).length,
});

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: "Email already registered" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });
    const accessToken = await createSessionAndIssueTokens(user, req, res);

    res.status(201).json({
      accessToken,
      user: formatUser(user),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isPassMatched = await bcrypt.compare(password, user.password);
    if (!isPassMatched) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const accessToken = await createSessionAndIssueTokens(user, req, res);
    res.json({
      accessToken,
      user: formatUser(user),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const refresh = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (!token) {
    return res.status(401).json({ message: "No refresh token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(403).json({ message: "Invalid refresh token" });
    }

    const hashed = hashToken(token);
    const session = user.sessions.find(
      (s) => s.refreshToken === hashed && s.isActive
    );

    if (!session) {
      return res.status(403).json({ message: "Session expired or logged out" });
    }

    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);
    session.refreshToken = hashToken(newRefreshToken);

    await user.save();
    res.cookie("refreshToken", newRefreshToken, refreshCookieOptions);

    res.json({
      accessToken: newAccessToken,
      user: formatUser(user),
    });
  } catch (error) {
    return res.status(403).json({ message: "Refresh token expired or invalid" });
  }
};

export const logout = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      const hashed = hashToken(token);
      const user = await User.findOne({ "sessions.refreshToken": hashed });
      if (user) {
        const session = user.sessions.find((s) => s.refreshToken === hashed);
        if (session) {
          session.isActive = false;
          session.logoutAt = new Date();
        }
        user.lastLogoutAt = new Date();
        await user.save();
      }
    }

    res.clearCookie("refreshToken", { ...refreshCookieOptions, maxAge: 0 });
    res.json({ message: "Logged out from current device" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const logoutAllDevices = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const now = new Date();
    user.sessions.forEach((s) => {
      if (s.isActive) {
        s.isActive = false;
        s.logoutAt = now;
      }
    });
    user.lastLogoutAt = now;
    await user.save();

    res.clearCookie("refreshToken", { ...refreshCookieOptions, maxAge: 0 });
    res.json({ message: "Logged out from all devices" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const logoutSessionById = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const session = user.sessions.id(req.params.sessionId);
    if (!session || !session.isActive) {
      return res.status(404).json({ message: "Active session not found" });
    }

    session.isActive = false;
    session.logoutAt = new Date();
    user.lastLogoutAt = new Date();
    await user.save();

    res.json({ message: "Device logged out successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getSessions = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "sessions createdAt lastLoginAt lastLogoutAt"
    );
    if (!user) return res.status(404).json({ message: "User not found" });

    const currentToken = req.cookies.refreshToken
      ? hashToken(req.cookies.refreshToken)
      : null;

    const formatted = user.sessions
      .map((s) => ({
        id: s._id,
        device: s.device,
        ip: s.ip,
        loginAt: s.loginAt,
        logoutAt: s.logoutAt,
        isActive: s.isActive,
        isCurrentDevice: currentToken ? s.refreshToken === currentToken : false,
      }))
      .sort((a, b) => new Date(b.loginAt) - new Date(a.loginAt));

    res.json({
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
      lastLogoutAt: user.lastLogoutAt,
      maxAllowedDevices: MAX_ACTIVE_DEVICES,
      activeSessions: formatted.filter((s) => s.isActive),
      sessionHistory: formatted,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteAccount = async (req, res) => {
  try {
    await Task.deleteMany({ user: req.user.id });
    await User.findByIdAndDelete(req.user.id);

    res.clearCookie("refreshToken", { ...refreshCookieOptions, maxAge: 0 });
    res.json({
      message: "Account and associated tasks deleted, and can not be recovered",
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user: formatUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};