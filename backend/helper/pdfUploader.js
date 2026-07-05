import { Readable } from "stream";
import cloudinary from "../utils/Cloudnary/cloundnairy.js";

export const uploadPdf = (buffer) => {

    console.log(Buffer.isBuffer(buffer));
    console.log(buffer.slice(0, 8).toString());
    try {
        return new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    resource_type: "image",
                    folder: "resume-builder",
                    format: "pdf",
                    public_id: `resume-${Date.now()}`,
                    access_mode: "public",
                },
                (error, result) => {

                    console.log("Cloudinary upload result:", result);
                    if (error) return reject(error);
                    resolve(result);
                }
            );

            Readable.from(buffer).pipe(stream);
        });

    } catch (error) {
        console.error("Error uploading PDF to Cloudinary:", error);
        throw new Error("Failed to upload PDF");
    }
};