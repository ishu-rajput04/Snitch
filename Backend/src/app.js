import express from "express"
import authRouter from "./routes/auth.route.js"
import morgan from "morgan"
import cookieParser from "cookie-parser"
const app = express()

app.use(express.json())
app.use(morgan("dev"))
app.use(cookieParser())

// health
app.get("/", (req, res) => {
    res.status(200).json({
        status: "ok"
    })
})

app.use("/api/auth", authRouter)

export default app