import app from "./src/app.js";

// health
app.get("/", (req, res) => {
    res.status(200).json({
        status:"ok"
    })
})
app.listen(3000, () => {
    console.log("server is running on port 3000.")
})