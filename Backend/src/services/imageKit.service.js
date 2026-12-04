import ImageKit, { toFile } from "@imagekit/nodejs"
import { CONFIG } from "../config/config.js"

const client = new ImageKit({
    privateKey: CONFIG.IMAGEKIT_API_KEY
})

// upload function

export async function uploadFile({ buffer, fileName, folder = "snitch" }) {

    const result = await client.files.upload({
        file: await toFile(buffer),
        fileName,
        folder
    })
    return result
    
}