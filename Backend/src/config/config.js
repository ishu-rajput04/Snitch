import dotenv from "dotenv"
dotenv.config()


if (!process.env.MONGO_URI) {
    throw new Error("MONGO URI is missing.")
}
if (!process.env.JWT_SECRET) {
    throw new Error("jwt secret is missing.")
}


export const CONFIG = {
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET 
}