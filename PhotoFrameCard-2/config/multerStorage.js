const multer = require("multer");
const path = require("path");
const fs = require("fs");
const sharp = require("sharp");


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: function (req, file, cb) {
    const uniqueName = `image-${Date.now()}-${Math.round(
      Math.random() * 1E9
    )}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Not  an image! Please upload an image."), false);
  }
};

// async function resizeImage(inputPath, outputPath, width=640, height=360){
//   await sharp(inputPath).resize({width, height, fit: "inside"}).toFile(outputPath);
//   return outputPath;
// }

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = {upload};
