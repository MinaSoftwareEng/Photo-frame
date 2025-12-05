const fs = require("fs");
const path = require("path");
const datapath = path.join(__dirname, "../dataStorage/data.json");
const { v4: uuidv4 } = require("uuid");
const puppeteer = require("puppeteer");
const uploadedImage = {};

exports.getUploadImageForm = (req, res, next) => {
  res.render("form", {
    pageTitle: "Upload image",
  });
};

exports.postUploadedImage = (req, res, next) => {
  if (!req.file) {
    return res.status(400).send("No image uploaded");
  }

  const userID = uuidv4();
  const fileName = req.file.filename;
  const imagePath = `/uploads/${fileName}`;

  //read from dataStorage
  fs.readFile(datapath, "utf8", (err, dataFile) => {
    let allUploads = JSON.parse(dataFile || "[]");
    if (!err && dataFile) {
      try {
        allUploads = JSON.parse(dataFile);
      } catch (parseErr) {
        allUploads = [];
      }
    }
    //upload an image
    const uploadImage = { id: userID, imagePath };
    allUploads.push(uploadImage);

    //write to dataStorage
    fs.writeFile(datapath, JSON.stringify(allUploads, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to save message" });
      }
      res.redirect(`/displayBirthdayCard/${userID}`);
    });
  });
};

exports.displayBirthdayCard = (req, res, next) => {
  const userID = req.params.id;
  //read from file
  fs.readFile(datapath, "utf8", (err, dataFile) => {
    if (err) {
      return res.status(500).json({ error: "Failed to read message" });
    }
    const allUploads = JSON.parse(dataFile);
    const uploads = allUploads.find((c) => c.id === userID);
    if (!uploads) {
      return res.status(404).send("No image found");
    }
    res.render("mainPage", {
      pageTitle: "Birthday Card",
      uploadedImage: uploads.imagePath,
      cardID: userID,
      pdf: false,
    });
  });
};

let browser;
(async () => {
  browser = await puppeteer.launch({ headless: true });
})();
exports.downloadPdf = async (req, res, next) => {
  const cardID = req.params.id;
  try{
    const allUploads = JSON.parse(fs.readFileSync(datapath, "utf8"));
    const record = allUploads.find(item => item.id === cardID);

    if(!record){
      return res.status(404).send("Card not found");
    }
    const imagePath = path.join(__dirname, "..", record.imagePath);

 //Puppeteer PDF generation
    const page = await browser.newPage();

    await page.goto(`http://localhost:3000/displayBirthdayCard/${cardID}`, {
      waitUntil: "domcontentloaded",
      timeout: 0,
    });

    await page.emulateMediaType("print");

    const pdfBuffer = await page.pdf({
      width: "148mm",
      height: "210mm",
      printBackground: true,
      margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" },
    });

    await page.close();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="result.pdf"');
    res.send(pdfBuffer);

    //Delete the uploaded file after sending response
    fs.unlink(imagePath, (err) => {
      if (err) {
        console.error("Failed to delete file:", err);
      } 
    });
    //Remove record from data.json
    const updated = allUploads.filter(item => item.id !== cardID);
    fs.writeFileSync(datapath, JSON.stringify(updated, null, 2));
  } catch (err) {
    console.error(err);
    res.status(500).send("Failed to generate PDF");
  }
};
