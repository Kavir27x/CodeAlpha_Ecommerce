# 🛒 ShopEase – 3D Interactive E-Commerce Store

A modern full-stack e-commerce web application built as part of the **CodeAlpha Full Stack Development Internship – Task 1**.

ShopEase provides a complete online shopping experience with customer authentication, product browsing, shopping cart, order management, admin controls, and interactive 3D product previews.

## ✨ Features

### 🛍️ Customer Features
- Browse 10 different products.
- View product details, prices, and stock availability.
- Interactive 360° 3D product previews.
- Search and filter products.
- Add products to the shopping cart.
- Update product quantities and remove items.
- Customer registration and login.
- Secure checkout and order placement.
- View customer order history.

### 🔐 Admin Features
- Secure admin authentication.
- Admin dashboard.
- Manage products.
- Update product information.
- Manage product stock.
- View customer orders.
- Update order status.

### 🛡️ Security Features
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based customer and admin authorization.
- Login and registration rate limiting.
- Input validation.
- Protected admin and customer routes.
- Helmet security headers.
- Environment variables for sensitive configuration.

## 🧰 Technologies Used

| Category | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| 3D Visualization | Three.js, GLB Models |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Security | Helmet, express-rate-limit |
| API Testing | Postman |
| Version Control | Git, GitHub |

## 📦 Project Structure

```text
ShopEase/
│
├── backend/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── Models/
│   ├── backpack.glb
│   ├── bluetooth-speaker.glb
│   ├── classic-watch.glb
│   ├── coffee-mug.glb
│   ├── flower-bouquet.glb
│   ├── headphones.glb
│   ├── perfume.glb
│   ├── running-shoes.glb
│   ├── smart-watch.glb
│   └── sunglasses.glb
│
├── postman/
├── index.html
├── shop.html
├── product.html
├── cart.html
├── admin-login.html
├── package.json
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Kavir27x/CodeAlpha_Ecommerce.git
```

### 2. Open the Project

```bash
cd CodeAlpha_Ecommerce
```

### 3. Install Frontend Dependencies

```bash
npm install
```

### 4. Install Backend Dependencies

```bash
cd backend
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add the required configuration values used by `backend/server.js` and the authentication routes:

```env
PORT=5000
JWT_SECRET=your_secure_jwt_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD_HASH=your_bcrypt_password_hash
```

Also configure your MongoDB Atlas connection string using the exact environment variable name expected by your backend.

**Important:** Never upload your `.env` file or expose your database credentials, JWT secret, or admin password hash publicly.

### 6. Start the Backend Server

From the `backend` directory:

```bash
node server.js
```

### 7. Run the Frontend

Open the project root folder in Visual Studio Code and launch `index.html` or `shop.html` using the Live Server extension.

## 🔗 Main API Routes

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/products` | Get all products |
| POST | `/api/users/register` | Customer registration |
| POST | `/api/users/login` | Customer login |
| POST | `/api/admin/login` | Admin login |
| POST | `/api/orders` | Place an order |

Additional product and order management routes are available for authorized users.

## 🧊 3D Product Experience

ShopEase uses Three.js and GLB 3D models to provide interactive product previews.

- Products display without continuous automatic rotation.
- Users can interact with the 3D viewer to rotate products.
- Multiple product models are supported.

## 🗄️ Database

ShopEase uses MongoDB Atlas to store:
- Customer information.
- Product details.
- Stock availability.
- Customer orders.

## 📸 Screenshots

Screenshots of the following sections can be added here:

- Home Page
- Product Listing
- 3D Product Viewer
- Shopping Cart
- Customer Login
- Admin Dashboard

## 🎯 Project Objective

The main objective of ShopEase is to develop a full-stack e-commerce application that combines modern web technologies, database integration, secure authentication, inventory management, and interactive 3D product visualization.

## 👨‍💻 Developer

**Kavirajkumar**

Computer Science and Engineering Student

**Project:** ShopEase – 3D Interactive E-Commerce Store

**Internship:** CodeAlpha – Full Stack Development

## 📄 License

This project was developed for educational and internship purposes.
