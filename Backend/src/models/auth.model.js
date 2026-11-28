import mongoose from "mongoose";
import bcrypt from "bcryptjs"
const userSchema = new mongoose.Schema({
    fullname: {
        type: String,
        required: true
    },
    email: {
        type: String,
        unique: [true, "email should be unique"],
        required: true
    },
    contact: {
        type: String,
        unique: [true, "phone no. should be unique."],
        required: true
    },
    role: {
        type: String,
        enum: ["seller", "buyer"],
        default: "buyer"
    },
    password: {
        type: String,
        required: true
    }
}, {
    timestamps: true
})

const userModel = mongoose.model("User", userSchema)

userSchema.pre('save', async () => {
    if (this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10)
})

userSchema.methods.comparePswd = async (enterPassword) => {
    return await bcrypt.compare(enterPassword, this.password)
}

export default userModel