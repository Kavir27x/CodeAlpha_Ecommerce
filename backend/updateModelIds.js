
require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");

const products = [
    { name: "Plastic Flower Bouquet", modelId: 1 },
    { name: "Wireless Headphones", modelId: 2 },
    { name: "Smart Watch", modelId: 3 },
    { name: "Running Shoes", modelId: 4 },
    { name: "Classic Watch", modelId: 5 },
    { name: "Premium Perfume", modelId: 6 },
    { name: "Sunglasses", modelId: 7 },
    { name: "Premium Backpack", modelId: 8 },
    { name: "Bluetooth Speaker", modelId: 9 },
    { name: "Ceramic Coffee Mug", modelId: 10 }
];

async function updateModelIds() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected!");

        for (const item of products) {
            const result = await Product.updateOne(
                { name: item.name },
                { $set: { modelId: item.modelId } }
            );

            if (result.matchedCount > 0) {
                console.log(`Updated: ${item.name} → Model ${item.modelId}`);
            } else {
                console.log(`Not Found: ${item.name}`);
            }
        }

        console.log("Model ID Update Completed!");

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

updateModelIds();
