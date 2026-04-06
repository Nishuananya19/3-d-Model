const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const auth = require("../middleware/auth");
const Model = require("../models/Model");
const router = express.Router();

// storage config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// Test route to verify file serving
router.get("/check/:filename", (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(__dirname, "../uploads", filename);
  
  console.log("🔍 Checking file:", filepath);
  
  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: "File not found", filepath });
  }
  
  const stats = fs.statSync(filepath);
  res.json({ 
    exists: true, 
    filename, 
    size: stats.size,
    path: filepath,
    url: `http://localhost:5000/uploads/${filename}`
  });
});

// Upload API
// router.post("/upload", auth, upload.single("file"), async (req, res) => {
//   try {
//     const newModel = new Model({
//       user: req.user.id,
//       fileName: req.file.filename,
//       filePath: req.file.path,
//     });

//     await newModel.save();

//     res.json({
//       message: "File uploaded and saved successfully",
//       data: newModel,
//     });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

router.post("/upload", auth, upload.single("file"), async (req, res) => {
  console.log("🔼 Upload request received");
  console.log("Headers:", req.headers);
  console.log("File received:", req.file); // should not be undefined
  console.log("User ID:", req.user?.id);

  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const uploadPath = path.join(__dirname, "../uploads", req.file.filename);
    console.log("📁 File saved to:", uploadPath);
    console.log("📊 File size:", req.file.size, "bytes");

    // Verify file exists
    if (!fs.existsSync(uploadPath)) {
      console.error("❌ File not found after upload!");
      return res.status(500).json({ error: "File verification failed" });
    }

    const newModel = new Model({
      user: req.user.id,
      fileName: req.file.filename,
      filePath: req.file.path,
    });

    await newModel.save();

    const fileUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    console.log("✅ Upload successful. URL:", fileUrl);

    res.json({
      message: "File uploaded and saved successfully",
      url: fileUrl, // frontend will use this
      data: newModel,
    });
  } catch (err) {
    console.error("❌ Upload error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET all models for logged-in user
router.get("/my-models", auth, async (req, res) => {
  try {
    const models = await Model.find({ user: req.user.id });

    res.json({
      count: models.length,
      data: models,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// SAVE CAMERA POSITION
router.put("/save-camera/:id", auth, async (req, res) => {
  try {
    const { position, target } = req.body;

    const model = await Model.findById(req.params.id);

    if (!model) {
      return res.status(404).json({ message: "Model not found" });
    }

    model.camera = {
      position,
      target,
    };

    await model.save();

    res.json({ message: "Camera saved successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
//delete model
router.delete("/:id", auth, async (req, res) => {
  try {
    const deleted = await Model.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Model not found" });
    }

    res.json({ message: "Model deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;