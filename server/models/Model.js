const mongoose = require("mongoose");

const modelSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  fileName: String,
  filePath: String,

  camera: {
  position: {
    x: Number,
    y: Number,
    z: Number,
  },
  target: {
    x: Number,
    y: Number,
    z: Number,
  },
},
  
  cameraPosition: {
    x: Number,
    y: Number,
    z: Number,
  },
  cameraTarget: {
    x: Number,
    y: Number,
    z: Number,
  },
  modelPosition: {
    x: Number,
    y: Number,
    z: Number,
  },
  modelRotation: {
    x: Number,
    y: Number,
    z: Number,
  },
  modelScale: Number,
  lastViewed: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Model", modelSchema);