
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Order = require("../models/Order");
const Product = require("../models/Product");
const adminAuth = require("../middleware/adminAuth");
const customerAuth = require("../middleware/customerAuth");
const User = require("../models/User");

// CREATE NEW ORDER - AUTHENTICATED CUSTOMER ONLY
router.post("/", customerAuth, async (req, res) => {

    const { customer, items, totalAmount } = req.body;

    if (
        !customer ||
        !customer.phone ||
        !customer.address ||
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Phone, address and cart items are required"
        });
    }

    const quantities = new Map();

    for (const item of items) {

        const productId = String(item.productId || "");
        const quantity = Number(item.quantity);

        if (
            !mongoose.Types.ObjectId.isValid(productId) ||
            !Number.isSafeInteger(quantity) ||
            quantity < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID or quantity"
            });
        }

        quantities.set(
            productId,
            (quantities.get(productId) || 0) + quantity
        );
    }

    let session;

    try {

        // Get verified customer from database
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Customer account not found."
            });
        }

        session = await mongoose.startSession();

        let savedOrder = null;

        console.log("ORDER TRANSACTION STARTING...");

        await session.withTransaction(async () => {

            const orderItems = [];
            let calculatedTotal = 0;

            for (const [productId, quantity] of quantities) {

                const product = await Product.findById(productId)
                    .session(session);

                if (!product) {
                    throw new Error("Product not found: " + productId);
                }

                console.log(
                    "PRODUCT FOUND:",
                    product.name,
                    "Current Stock:",
                    product.stock
                );

                if (product.stock < quantity) {
                    throw new Error(
                        `Insufficient stock for ${product.name}. Available: ${product.stock}`
                    );
                }

                calculatedTotal += product.price * quantity;

                const updatedProduct = await Product.findOneAndUpdate(
                    {
                        _id: product._id,
                        stock: { $gte: quantity }
                    },
                    {
                        $inc: {
                            stock: -quantity
                        }
                    },
                    {
                        session: session,
                        returnDocument: "after",
                        runValidators: true
                    }
                );

                if (!updatedProduct) {
                    throw new Error(
                        "Stock update failed for " + product.name
                    );
                }

                console.log(
                    "STOCK UPDATED:",
                    product.name,
                    "New Stock:",
                    updatedProduct.stock
                );

                orderItems.push({
                    productId: product._id.toString(),
                    name: product.name,
                    price: product.price,
                    quantity: quantity
                });
            }

            // VERIFY ORDER TOTAL
            if (
                !Number.isFinite(Number(totalAmount)) ||
                Math.abs(Number(totalAmount) - calculatedTotal) > 0.01
            ) {
                throw new Error(
                    "Order total mismatch. Please refresh your cart."
                );
            }

            // SAVE ORDER WITH VERIFIED CUSTOMER IDENTITY
            const newOrder = new Order({
                userId: user._id,

                customer: {
                    name: user.name,
                    email: user.email,
                    phone: String(customer.phone).trim(),
                    address: String(customer.address).trim()
                },

                items: orderItems,
                totalAmount: calculatedTotal
            });

            await newOrder.save({ session });

            savedOrder = newOrder;

            console.log("ORDER SAVED:", savedOrder._id);

        });

        console.log("ORDER TRANSACTION COMPLETED SUCCESSFULLY");

        res.status(201).json({
            success: true,
            message: "Order placed successfully! Stock updated.",
            order: savedOrder
        });

    } catch (error) {

        console.error("ORDER TRANSACTION FAILED:", error);

        res.status(400).json({
            success: false,
            message: error.message || "Failed to place order"
        });

    } finally {

        if (session) {
            await session.endSession();
        }

    }

});


// GET CUSTOMER'S OWN ORDERS
router.get("/mine", customerAuth, async (req, res) => {

    try {

        const orders = await Order.find({
            userId: req.user.userId
        }).sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            orders
        });

    } catch (error) {

        console.error("Customer Orders Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch customer orders"
        });

    }

});


// GET ALL ORDERS - ADMIN ONLY
router.get("/", adminAuth, async (req, res) => {

    try {

        const orders = await Order.find().sort({
            createdAt: -1
        });

        res.status(200).json(orders);

    } catch (error) {

        console.error("Fetch Orders Error:", error.message);

        res.status(500).json({
            message: "Failed to fetch orders",
            error: error.message
        });

    }

});


// UPDATE ORDER STATUS - ADMIN ONLY
router.patch("/:id/status", adminAuth, async (req, res) => {

    try {

        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!updatedOrder) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Order status updated successfully!",
            order: updatedOrder
        });

    } catch (error) {

        console.error("Status Update Error:", error.message);

        res.status(500).json({
            message: "Failed to update order status",
            error: error.message
        });

    }

});


// GET ORDER BY ID - OWNER ONLY
router.get("/:id", customerAuth, async (req, res) => {

    try {

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID"
            });
        }

        const order = await Order.findOne({
            _id: req.params.id,
            userId: req.user.userId
        });

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        res.status(200).json({
            success: true,
            order
        });

    } catch (error) {

        console.error("Fetch Order Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch order"
        });

    }

});

module.exports = router;
