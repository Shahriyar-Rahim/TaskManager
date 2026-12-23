import jwt from "jsonwebtoken"
import crypto from "crypto"

const isProduction = process.env.NODE_ENV === "production";


export const generateAccessToken = (userId) => jwt.sign({
    id: userId
},
process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m"}
)

export const generateRefreshToken = (userId) => 
    jwt.sign({
        id: userId
    },
    process.env.REFRESH_TOKEN_SECRET, {expiresIn: "7d"}
)

export const hashToken = (token) => 
    crypto.createHash("sha256").update(token).digest("hex")


export const refreshCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
}