const mongoose = require("mongoose");

const tagSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true }
  },
  { _id: true } // give each tag its own _id
);

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },
    tags: [tagSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);
