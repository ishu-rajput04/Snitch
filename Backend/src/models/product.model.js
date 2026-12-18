import mongoose from "mongoose";
import priceSchema from './price.schema.js'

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
        type: priceSchema,
        required: true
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
    ],
    variants: [
        {
            images: [
                {
                    url: {
                        type: String,
                        required: true
                    }
                }
            ],
            stock: {
                type: Number,
                required: true
            },
            attributes: {
                type: Map,
                of: String
            },
            price: {
                type: priceSchema
            }
        }
    ]
},
    { timestamps: true })

const pdtModel = mongoose.model("Product", pdtSchema)

export default pdtModel