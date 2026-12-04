import mongoose from "mongoose";

const pdtSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    price: {
        amount: {
            type: Number,
            required: true
        },
        currency: {
            type: String,
            enum: ["USD", "INR", "EUR", "GBP", "JPY", "CAD", "AUD"],
            default: "INR"
        }
    },
    images: [
        {
            url: {
                type: String,
                required: true
            },
            alt: {
                type: String,
                required: true
            }
        }
    ]
},
    { timestamps: true })

const pdtModel = mongoose.model("Product", pdtSchema)

export default pdtModel