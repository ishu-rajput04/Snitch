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
        unique: true,
        sparse: true,
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true,
    },
    role: {
        type: String,
        enum: ["seller", "buyer"],
        default: "buyer"
    },
    password: {
        type: String,
        required:function(){
            return !this.googleId
        }
    }
}, {
    timestamps: true
})


userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    const hashPswd = await bcrypt.hash(this.password, 10)
    this.password = hashPswd
})

userSchema.methods.comparePswd = async function (enterPassword) {
    return await bcrypt.compare(enterPassword, this.password)
}

const userModel = mongoose.model("User", userSchema)

export default userModel