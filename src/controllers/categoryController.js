const Category = require("../models/Category");

/**
 * Create a new category
 * POST /api/categories
 */
exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const existing = await Category.findOne({ name });
    if (existing) {
      return res.status(409).json({ message: "Category name already exists" });
    }

    const category = await Category.create({ name, description, tags: [] });
    return res.status(201).json(category);
  } catch (error) {
    console.error("createCategory error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * Get all categories
 * GET /api/categories
 */
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    return res.status(200).json(categories);
  } catch (error) {
    console.error("getAllCategories error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * Get a single category by ID
 * GET /api/categories/:categoryId
 */
exports.getCategoryById = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const category = await Category.findById(categoryId);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    return res.status(200).json(category);
  } catch (error) {
    console.error("getCategoryById error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * Update a category
 * PUT /api/categories/:categoryId
 */
exports.updateCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name, description } = req.body;

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (name) category.name = name;
    if (description !== undefined) category.description = description;

    await category.save();
    return res.status(200).json(category);
  } catch (error) {
    console.error("updateCategory error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * Delete a category
 * DELETE /api/categories/:categoryId
 */
exports.deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const deleted = await Category.findByIdAndDelete(categoryId);

    if (!deleted) {
      return res.status(404).json({ message: "Category not found" });
    }

    return res.status(200).json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("deleteCategory error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * Add tags to a category (single or multiple)
 * POST /api/categories/:categoryId/tags
 * Body: { label, value } OR [ {label, value}, ... ]
 */
exports.addTagsToCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    let tags = req.body;

    if (!tags || (Array.isArray(tags) && tags.length === 0)) {
      return res.status(400).json({ message: "Tag data is required" });
    }

    if (!Array.isArray(tags)) {
      tags = [tags];
    }

    // basic validation
    for (const t of tags) {
      if (!t.label || !t.value) {
        return res.status(400).json({
          message: "Each tag must have 'label' and 'value'"
        });
      }
    }

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    category.tags.push(...tags);
    await category.save();

    return res.status(200).json({
      message: "Tags added successfully",
      tags: category.tags
    });
  } catch (error) {
    console.error("addTagsToCategory error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * Get all tags for a category
 * GET /api/categories/:categoryId/tags
 */
exports.getTagsForCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const category = await Category.findById(categoryId).select("tags name");

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    return res.status(200).json({
      categoryId: category._id,
      categoryName: category.name,
      tags: category.tags
    });
  } catch (error) {
    console.error("getTagsForCategory error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * Get a single tag inside a category
 * GET /api/categories/:categoryId/tags/:tagId
 */
exports.getSingleTag = async (req, res) => {
  try {
    const { categoryId, tagId } = req.params;

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const tag = category.tags.id(tagId);
    if (!tag) {
      return res.status(404).json({ message: "Tag not found in this category" });
    }

    return res.status(200).json(tag);
  } catch (error) {
    console.error("getSingleTag error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * Update a tag inside a category
 * PUT /api/categories/:categoryId/tags/:tagId
 */
exports.updateTag = async (req, res) => {
  try {
    const { categoryId, tagId } = req.params;
    const { label, value } = req.body;

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const tag = category.tags.id(tagId);
    if (!tag) {
      return res.status(404).json({ message: "Tag not found in this category" });
    }

    if (label) tag.label = label;
    if (value) tag.value = value;

    await category.save();

    return res.status(200).json({
      message: "Tag updated successfully",
      tag
    });
  } catch (error) {
    console.error("updateTag error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * Delete a tag from a category
 * DELETE /api/categories/:categoryId/tags/:tagId
 */
exports.deleteTag = async (req, res) => {
  try {
    const { categoryId, tagId } = req.params;

    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const tag = category.tags.id(tagId);
    if (!tag) {
      return res.status(404).json({ message: "Tag not found in this category" });
    }

    tag.deleteOne(); // remove subdocument
    await category.save();

    return res.status(200).json({ message: "Tag deleted successfully" });
  } catch (error) {
    console.error("deleteTag error:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};
