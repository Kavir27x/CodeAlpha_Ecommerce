
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Product = require("../models/Product");
const adminAuth = require("../middleware/adminAuth");

// Allowed product fields
const ALLOWED_FIELDS = [
    "name",
    "price",
    "category",
    "image",
    "modelId",
    "description",
    "stock"
];

// Validate product input
function validateProduct(data, isUpdate = false) {

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return "Invalid product data.";
    }

    const keys = Object.keys(data);

    if (keys.length === 0) {
        return "Product data cannot be empty.";
    }

    const invalidFields = keys.filter(
        key => !ALLOWED_FIELDS.includes(key)
    );

    if (invalidFields.length > 0) {
        return "Invalid product fields: " + invalidFields.join(", ");
    }

    const requiredFields = ["name", "price", "category", "image"];

    if (!isUpdate) {
        for (const field of requiredFields) {
            if (data[field] === undefined || data[field] === null || data[field] === "") {
                return `${field} is required.`;
            }
        }
    }

    if (data.name !== undefined) {
        if (typeof data.name !== "string" || !data.name.trim() || data.name.length > 100) {
            return "Product name must be between 1 and 100 characters.";
        }
    }

    if (data.price !== undefined) {
        if (typeof data.price !== "number" || !Number.isFinite(data.price) || data.price < 0) {
            return "Price must be a valid non-negative number.";
        }
    }

    if (data.category !== undefined) {
        if (typeof data.category !== "string" || !data.category.trim() || data.category.length > 50) {
            return "Category must be between 1 and 50 characters.";
        }
    }

    if (data.image !== undefined) {
        if (typeof data.image !== "string" || !data.image.trim() || data.image.length > 500) {
            return "Invalid product image.";
        }
    }

    if (data.modelId !== undefined && data.modelId !== null) {
        if (!Number.isInteger(data.modelId) || data.modelId < 1 || data.modelId > 10) {
            return "Model ID must be between 1 and 10.";
        }
    }

    if (data.description !== undefined) {
        if (typeof data.description !== "string" || data.description.length > 2000) {
            return "Description must not exceed 2000 characters.";
        }
    }

    if (data.stock !== undefined) {
        if (!Number.isSafeInteger(data.stock) || data.stock < 0) {
            return "Stock must be a non-negative integer.";
        }
    }

    return null;
}

// GET ALL PRODUCTS - PUBLIC
router.get("/", async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });

        return res.status(200).json(products);

    } catch (error) {
        console.error("Get Products Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch products."
        });
    }
});

// GET SINGLE PRODUCT - PUBLIC
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        return res.status(200).json(product);

    } catch (error) {
        console.error("Get Product Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch product."
        });
    }
});

// ADD PRODUCT - ADMIN ONLY
router.post("/", adminAuth, async (req, res) => {
    try {
        const validationError = validateProduct(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const product = new Product(req.body);

        await product.save();

        return res.status(201).json({
            success: true,
            message: "Product added successfully.",
            product
        });

    } catch (error) {
        console.error("Add Product Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to add product."
        });
    }
});

// UPDATE PRODUCT - ADMIN ONLY
router.put("/:id", adminAuth, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const validationError = validateProduct(req.body, true);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            { $set: req.body },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product updated successfully.",
            product: updatedProduct
        });

    } catch (error) {
        console.error("Update Product Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update product."
        });
    }
});

// DELETE PRODUCT - ADMIN ONLY
router.delete("/:id", adminAuth, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID."
            });
        }

        const deletedProduct = await Product.findByIdAndDelete(id);

        if (!deletedProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Product deleted successfully."
        });

    } catch (error) {
        console.error("Delete Product Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to delete product."
        });
    }
});

module.exports = router;
