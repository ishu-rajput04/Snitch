import mongoose, { mongo } from "mongoose";
import { CONFIG } from "./config.js";

const mongoURI = CONFIG.MONGO_URI

export async function connectToDb() {
    try {
        await mongoose.connect(mongoURI)
        console.log("connected to DB")
    }
    catch (error) {
        throw new Error(error)
    }
}