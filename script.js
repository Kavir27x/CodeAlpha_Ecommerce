
/* =========================================
   SHOPEASE - FULL STACK PRODUCT SYSTEM
   FRONTEND + NODE.JS + MONGODB
========================================= */

// Backend API URL
const API_URL = "http://127.0.0.1:5000/api/products";

// Product model IDs
const productModelIds = {
    "Plastic Flower Bouquet": 1,
    "Wireless Headphones": 2,
    "Smart Watch": 3,
    "Running Shoes": 4,
    "Classic Watch": 5,
    "Premium Perfume": 6,
    "Sunglasses": 7,
    "Premium Backpack": 8,
    "Bluetooth Speaker": 9,
    "Ceramic Coffee Mug": 10
};

let products = [];

/* =========================================
   1. SAFE LOCAL STORAGE
========================================= */

function getStoredData(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error("Storage Error:", key, error);
        return fallback;
    }
}

const loggedInUser = getStoredData("shopEaseLoggedInUser", null);

let cart = getStoredData("shopEaseCart", []);

if (!Array.isArray(cart)) {
    cart = [];
}

/* =========================================
   2. AUTHENTICATION
========================================= */

if (
    !loggedInUser &&
    window.location.pathname.endsWith("index.html")
) {
    window.location.replace("auth.html");
}

/* =========================================
   3. HTML ELEMENTS
========================================= */

const productContainer = document.getElementById("product-container");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartCount = document.getElementById("cart-count");
const userName = document.getElementById("user-name");
const logoutBtn = document.getElementById("logout-btn");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const sortFilter = document.getElementById("sort-filter");
const addToCartBtn = document.getElementById("addToCartBtn");

/* =========================================
   4. DISPLAY USER
========================================= */

if (loggedInUser && userName) {
    userName.textContent =
        "Welcome, " + (loggedInUser.name || "Customer");
}

/* =========================================
   5. LOGOUT
========================================= */

if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
        localStorage.removeItem("shopEaseLoggedInUser");
        sessionStorage.removeItem("shopEaseUserToken");
        window.location.replace("auth.html");
    });
}

/* =========================================
   6. LOAD PRODUCTS FROM MONGODB
========================================= */

async function loadProducts() {

    if (!productContainer) return;

    productContainer.innerHTML =
        "<p>Connecting to ShopEase API...</p>";

    console.log("ShopEase: Fetching products from:", API_URL);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {

        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            },
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error("Server Error: HTTP " + response.status);
        }

        const databaseProducts = await response.json();

        if (!Array.isArray(databaseProducts)) {
            throw new Error("Invalid products API response");
        }

        products = databaseProducts.map(product => ({
            ...product,
            id: Number(
                product.modelId ||
                productModelIds[product.name] ||
                0
            )
        }));

        console.log("MongoDB Products Loaded:", products);

        const urlParams = new URLSearchParams(
            window.location.search
        );

        const searchQuery = urlParams.get("search");

        if (searchInput && searchQuery !== null) {
            searchInput.value = searchQuery;
        }

        filterProducts();

    } catch (error) {

        console.error("Product Loading Error:", error);

        let errorMessage = error.message;

        if (error.name === "AbortError") {
            errorMessage =
                "Request timed out. Backend is not responding.";
        } else if (error instanceof TypeError) {
            errorMessage =
                "Cannot connect to backend. Check server and network connection.";
        }

        productContainer.innerHTML = `
            <div style="text-align:center;padding:30px;">
                <h3>Unable to Load Products</h3>
                <p>${errorMessage}</p>
                <button onclick="loadProducts()">
                    Try Again
                </button>
            </div>
        `;

    } finally {
        clearTimeout(timeout);
    }
}

/* =========================================
   7. DISPLAY PRODUCTS - OPTIMIZED
========================================= */

function displayProducts(filteredProducts = products) {

    if (!productContainer) return;

    if (!Array.isArray(filteredProducts) ||
        filteredProducts.length === 0) {

        productContainer.innerHTML = "<p>No products found!</p>";
        return;
    }

    const html = filteredProducts.map(product => {

        const index = products.findIndex(
            item => item._id === product._id
        );

        const modelId =
            product.id ||
            productModelIds[product.name] ||
            0;

        return `
            <div class="product-card">

                <div
                    class="product-3d-viewer"
                    data-product-id="${modelId}"
                >
                    <div class="viewer-loading">
                        Loading 3D Model...
                    </div>
                </div>

                <h3>${product.name}</h3>

                <p>₹${product.price}</p>

                <p>
                    ${Number(product.stock) > 0
                ? "In Stock: " + product.stock
                : "Out of Stock"
            }
                </p>

                <button
                    onclick="addToCart(${index})"
                    ${Number(product.stock) <= 0 ? "disabled" : ""}
                >
                    Add to Cart
                </button>

                <button
                    onclick="openProduct(${modelId})"
                    ${!modelId ? "disabled" : ""}
                >
                    View Product
                </button>

            </div>
        `;
    }).join("");

    productContainer.innerHTML = html;

    // Initialize 3D viewers after rendering cards
    if (typeof window.initializeStore3D === "function") {
        window.initializeStore3D();
    }
}

/* =========================================
   8. OPEN PRODUCT DETAILS
========================================= */

function openProduct(productId) {

    const validProductId = Number(productId);

    if (
        !Number.isInteger(validProductId) ||
        validProductId < 1 ||
        validProductId > 10
    ) {
        alert("Invalid Product ID!");
        return;
    }

    window.location.href =
        "product.html?id=" + validProductId;
}

/* =========================================
   9. SEARCH, FILTER AND SORT
========================================= */

function filterProducts() {

    if (!searchInput || !categoryFilter || !sortFilter) {
        displayProducts();
        return;
    }

    const searchText =
        searchInput.value.toLowerCase().trim();

    const selectedCategory = categoryFilter.value;
    const selectedSort = sortFilter.value;

    let filteredProducts = products.filter(product => {

        const matchesSearch =
            (product.name || "")
                .toLowerCase()
                .includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    if (selectedSort === "low-high") {
        filteredProducts.sort((a, b) => a.price - b.price);

    } else if (selectedSort === "high-low") {
        filteredProducts.sort((a, b) => b.price - a.price);

    } else if (selectedSort === "name-asc") {
        filteredProducts.sort((a, b) =>
            (a.name || "").localeCompare(b.name || "")
        );

    } else if (selectedSort === "name-desc") {
        filteredProducts.sort((a, b) =>
            (b.name || "").localeCompare(a.name || "")
        );
    }

    displayProducts(filteredProducts);
}

/* =========================================
   10. SEARCH EVENT LISTENERS
========================================= */

if (searchInput) {
    searchInput.addEventListener("input", filterProducts);
}

if (categoryFilter) {
    categoryFilter.addEventListener("change", filterProducts);
}

if (sortFilter) {
    sortFilter.addEventListener("change", filterProducts);
}

/* =========================================
   11. SAVE CART
========================================= */

function saveCart() {
    localStorage.setItem(
        "shopEaseCart",
        JSON.stringify(cart)
    );
}

/* =========================================
   12. ADD PRODUCT TO CART
========================================= */

function addToCart(index) {

    const selectedProduct = products[index];

    if (!selectedProduct) {
        alert("Product not found!");
        return;
    }

    addProductToCart(selectedProduct);
}

/* =========================================
   13. ADD PRODUCT USING MONGODB ID
========================================= */

function addProductToCart(selectedProduct) {

    if (!selectedProduct || !selectedProduct._id) {
        alert("Invalid product!");
        return;
    }

    if (
        selectedProduct.stock !== undefined &&
        Number(selectedProduct.stock) <= 0
    ) {
        alert("This product is out of stock!");
        return;
    }

    const existingProduct = cart.find(
        item => item._id === selectedProduct._id
    );

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            ...selectedProduct,
            quantity: 1
        });
    }

    saveCart();
    renderCart();

    alert("Product added to cart successfully!");
}

/* =========================================
   14. PRODUCT DETAILS PAGE CART BUTTON
========================================= */

if (addToCartBtn) {

    addToCartBtn.disabled = true;
    addToCartBtn.textContent = "Loading Product...";

    window.addEventListener("mongoProductLoaded", function () {

        const selectedProduct = window.selectedMongoProduct;

        if (!selectedProduct) return;

        if (Number(selectedProduct.stock) <= 0) {
            addToCartBtn.disabled = true;
            addToCartBtn.textContent = "Out of Stock";
            return;
        }

        addToCartBtn.disabled = false;
        addToCartBtn.textContent = "Add to Cart";
    });

    addToCartBtn.addEventListener("click", function () {

        const selectedProduct = window.selectedMongoProduct;

        if (!selectedProduct) {
            alert("Product is still loading!");
            return;
        }

        addProductToCart(selectedProduct);
    });
}

/* =========================================
   15. DISPLAY CART
========================================= */

function renderCart() {

    let total = 0;
    let count = 0;

    cart.forEach(item => {

        const quantity = Number(item.quantity) || 0;
        const price = Number(item.price) || 0;

        total += price * quantity;
        count += quantity;
    });

    if (cartCount) {
        cartCount.textContent = count;
    }

    if (cartTotal) {
        cartTotal.textContent = total;
    }

    if (!cartItems) return;

    if (cart.length === 0) {
        cartItems.innerHTML = "<p>Your cart is empty!</p>";
        return;
    }

    const cartHTML = cart.map((item, index) => `
        <div class="cart-item">

            <h3>${item.name}</h3>

            <p>Price: ₹${item.price}</p>

            <button onclick="changeQuantity(${index}, -1)">
                -
            </button>

            <span>${item.quantity}</span>

            <button onclick="changeQuantity(${index}, 1)">
                +
            </button>

            <button onclick="removeProduct(${index})">
                Remove
            </button>

            <p>
                Subtotal:
                ₹${Number(item.price) * Number(item.quantity)}
            </p>

        </div>
    `).join("");

    cartItems.innerHTML = cartHTML;
}

/* =========================================
   16. CHANGE QUANTITY
========================================= */

function changeQuantity(index, change) {

    if (!cart[index]) return;

    cart[index].quantity += change;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    renderCart();
}

/* =========================================
   17. REMOVE PRODUCT
========================================= */

function removeProduct(index) {

    if (index < 0 || index >= cart.length) return;

    cart.splice(index, 1);

    saveCart();
    renderCart();
}

/* =========================================
   18. INITIALIZE CART
========================================= */

renderCart();

/* =========================================
   19. INITIALIZE PRODUCTS
========================================= */

if (productContainer) {
    loadProducts();
}

/* =========================================
   20. GLOBAL FUNCTIONS
========================================= */

window.loadProducts = loadProducts;
window.addToCart = addToCart;
window.openProduct = openProduct;
window.changeQuantity = changeQuantity;
window.removeProduct = removeProduct;
window.renderCart = renderCart;

console.log("ShopEase JavaScript Started Successfully!");
