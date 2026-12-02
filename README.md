
# SNITCH – E-Commerce Website

A modern, responsive fashion e-commerce web application inspired by SNITCH, designed to deliver a smooth online shopping experience.

## 🚀 Project Overview

SNITCH is a full-stack e-commerce application where users can explore fashion products, view product details, add items to their cart, manage wishlists, and securely place orders.

## ✨ Features

- User Authentication & Authorization
- Responsive Homepage
- Product Listing & Categories
- Product Search & Filtering
- Product Details Page
- Shopping Cart Management
- Wishlist Functionality
- Secure Checkout
- Payment Gateway Integration
- Order Management
- Admin Dashboard
- Product & Inventory Management

## 🛠️ Tech Stack

**Frontend**
- React.js
- JavaScript
- Redux Toolkit
- HTML5
- CSS3 / Tailwind CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

**Tools & Technologies**
- Git & GitHub
- REST APIs
- JWT Authentication
- Cloudinary
- Postman

## 📁 Project Structure

```text
SNITCH/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── redux/
│       ├── services/
│       ├── assets/
│       └── App.jsx
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   └── server.js
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SNITCH
```

### 2. Setup Frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Setup Backend

```bash
cd backend
npm install
npm run dev
```

### 4. Environment Variables

Create a `.env` file inside the backend directory.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback
FRONTEND_URL=http://localhost:5173
```

Configure the Google OAuth client with the callback URL above as an authorized redirect URI.

## 🌐 Application URLs

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## 📌 Project Status

🟡 Development Started

More features and improvements will be added as development progresses.

## 👨‍💻 Author

Developed with ❤️ as a full-stack development project.

---

**Note:** This project is inspired by SNITCH for educational and portfolio purposes. It is not affiliated with or officially endorsed by the SNITCH brand.
