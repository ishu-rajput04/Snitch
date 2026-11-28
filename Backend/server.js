import dns from 'dns'
dns.setServers(["8.8.8.8", "1.1.1.1"])

import app from "./src/app.js";
import { connectToDb } from "./src/config/db.js";

connectToDb()

app.listen(3000, () => {
    console.log("server is running on port 3000.")
})