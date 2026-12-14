import { error } from "console";
import multer from "multer"
import path from "path"

const storage = multer.diskStorage({
    destination:(req, file, cb) => {
        cb(null, "uploads")
    },
    filename : (req, file, cb) => {
        const uniquename = Date.now() + "_" + file.originalname ; 
        cb(null, uniquename);
    }
})

const ALLOWED_IMAGE_EXTENSIONS = new Set([".jpeg", ".jpg", ".png", ".svg", ".webp"]);
const ALLOWED_IMAGE_MIMETYPES = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/svg+xml",
    "image/webp"
]);

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isExtAllowed = ALLOWED_IMAGE_EXTENSIONS.has(ext);
    const isMimeAllowed = ALLOWED_IMAGE_MIMETYPES.has(file.mimetype);

    if (isExtAllowed && isMimeAllowed) {
        cb(null, true);
    } else {
        cb(new Error("Only JPEG, JPG, PNG, SVG, and WEBP images are allowed"));
    }
}

const uploads = multer({
    storage,
    limits:{
        fileSize: 1024 * 1024 * 2
    },
    fileFilter
})

export const uploadImages = (req, res, next) => {
    const uploader = uploads.array("images", 5)

    uploader(req, res, function(err){
        if(err instanceof multer.MulterError){
            return res.status(400).json({
                success:false,
                message:err.message
            })
        }else if(err){
            return res.status(400).json({
                success:false,
                message:err.message
            })
        }
        next()
    })
}

export const uploadBlogImage = (req, res, next) => {
    const uploader = uploads.single("featuredImage")

    uploader(req, res, function(err){
        if(err instanceof multer.MulterError){
            return res.status(400).json({
                success:false,
                message:err.message
            })
        }else if(err){
            return res.status(400).json({
                success:false,
                message:err.message
            })
        }
        next()
    })
}

export const uploadInline = (req, res, next) => {
    const uploader = uploads.single("image")

    uploader(req, res, function(err){
        if(err instanceof multer.MulterError){
            return res.status(400).json({
                success:false,
                message:err.message
            })
        }else if(err){
            return res.status(400).json({
                success:false,
                message:err.message
            })
        }
        next()
    })
}