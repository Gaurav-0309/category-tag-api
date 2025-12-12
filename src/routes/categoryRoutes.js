const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");

// Category CRUD
router.post("/categories", categoryController.createCategory);
router.get("/categories", categoryController.getAllCategories);
router.get("/categories/:categoryId", categoryController.getCategoryById);
router.put("/categories/:categoryId", categoryController.updateCategory);
router.delete("/categories/:categoryId", categoryController.deleteCategory);

// Tags under category
router.post("/categories/:categoryId/tags", categoryController.addTagsToCategory);
router.get("/categories/:categoryId/tags", categoryController.getTagsForCategory);
router.get("/categories/:categoryId/tags/:tagId", categoryController.getSingleTag);
router.put("/categories/:categoryId/tags/:tagId", categoryController.updateTag);
router.delete("/categories/:categoryId/tags/:tagId", categoryController.deleteTag);

module.exports = router;
