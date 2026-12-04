import dotenv from "dotenv"
dotenv.config()


if (!process.env.MONGO_URI) {
    throw new Error("MONGO URI is missing.")
}
if (!process.env.JWT_SECRET) {
    throw new Error("jwt secret is missing.")
}

if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error("Google Client ID is missing.")
}
if (!process.env.GOOGLE_CLIENT_SECRET) {
    throw new Error("Google Client Secret is missing.")
}
if (!process.env.NODE_ENV) {
    throw new Error("Node environment is missing.")
}
if (!process.env.IMAGEKIT_API_KEY) {
    throw new Error("Imagekit API key is missing.")
}
export const CONFIG = {
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:3000/api/auth/google/callback",
    FRONTEND_URL: process.env.FRONTEND_URL || "http://localhost:5173",
    NODE_ENV: process.env.NODE_ENV || "development",
    IMAGEKIT_API_KEY: process.env.IMAGEKIT_API_KEY,
}