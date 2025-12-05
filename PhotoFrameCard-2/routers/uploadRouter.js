const router = require('express').Router();
const uploadController = require('../controllers/uploadController');
const { upload, resizeImage } = require("../config/multerStorage");

router.get("/getUploadImageForm", uploadController.getUploadImageForm);

router.get("/displayBirthdayCard/:id", uploadController.displayBirthdayCard);

router.post("/uploadImage", upload.single("image"), uploadController.postUploadedImage);

router.get("/download-pdf/:id", uploadController.downloadPdf);



module.exports = router;
