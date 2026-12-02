import mongoose from "mongoose";
import { CONFIG } from "./config.js";
import userModel from "../models/auth.model.js";

const mongoURI = CONFIG.MONGO_URI

export async function connectToDb() {
    try {
        await mongoose.connect(mongoURI)
        const collectionExists = await mongoose.connection.db
            .listCollections({ name: userModel.collection.name }, { nameOnly: true })
            .hasNext()

        if (!collectionExists) {
            await userModel.createCollection()
        }

        const indexes = await userModel.collection.indexes()
        const contactIndex = indexes.find(index => index.key.contact === 1)
        if (contactIndex && (!contactIndex.unique || !contactIndex.sparse)) {
            await userModel.collection.dropIndex(contactIndex.name)
        }

        await userModel.collection.createIndex({ email: 1 }, { unique: true })
        await userModel.collection.createIndex({ contact: 1 }, { unique: true, sparse: true })
        await userModel.collection.createIndex({ googleId: 1 }, { unique: true, sparse: true })
        console.log("connected to DB.")
    }
    catch (error) {
        throw new Error(error)
    }
}