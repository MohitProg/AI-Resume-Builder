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

export const updatePdf = (buffer, publicId) => {

    console.log(Buffer.isBuffer(buffer));
    console.log(buffer.slice(0, 8).toString());

    if (!publicId) {
        throw new Error("public_id is required to update a PDF");
    }

    try {
        return new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    resource_type: "image",
                    format: "pdf",
                    public_id: publicId,
                    overwrite: true,
                    invalidate: true,
                    access_mode: "public",
                },
                (error, result) => {

                    console.log("Cloudinary update result:", result);
                    if (error) return reject(error);
                    resolve(result);
                }
            );

            Readable.from(buffer).pipe(stream);
        });

    } catch (error) {
        console.error("Error updating PDF on Cloudinary:", error);
        throw new Error("Failed to update PDF");
    }
};


export const deletePdf = (publicId) => {

    if (!publicId) {
        throw new Error("public_id is required to delete a PDF");
    }

    try {
        return new Promise((resolve, reject) => {
            cloudinary.uploader.destroy(
                publicId,
                {
                    resource_type: "image",
                    invalidate: true,
                },
                (error, result) => {
                    console.log("Cloudinary delete result:", result);
                    if (error) return reject(error);
                    resolve(result);
                }
            );
        });

    } catch (error) {
        console.error("Error deleting PDF from Cloudinary:", error);
        throw new Error("Failed to delete PDF");
    }
};