# Digital Warranty Manager

A secure MERN web application to store products, warranty durations, purchase documents, and expiry information in one account-based system.

**Developer:** Your Name | Institution / Course | GitHub or LinkedIn link

## Problem Statement

Warranty details are often scattered across paper bills, emails, and phone galleries, so users lose invoices and miss expiry dates. Digital Warranty Manager keeps all warranty records and documents in one place and shows which warranties are active, expiring soon, or expired.

## Features

- User registration and login with HTTP-only JWT authentication
- Add, view, edit, search, filter, sort, and delete products (CRUD)
- Upload bill and warranty documents (PDF, JPG, PNG, WEBP; max 5 MB)
- Warranty expiry date and status calculated automatically by the server
- Dashboard and Expiring Soon view (warranties ending within 30 days)
- Profile and password management
- Responsive interface

**Validation:** warranty duration 1-120 months, no future purchase dates, password of at least 8 characters with a letter and a number, file type and size checks.

**Error handling:** centralized error middleware, ownership checks on every product, and CSRF protection through the `X-Requested-With` header.

## Technologies Used

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, SCSS, Axios, React Router |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| File Storage | Cloudinary or local disk |
| Deployment | MongoDB Atlas, Render, Vercel |

## Architecture

```text
React Frontend
      |  Axios + HTTP-only cookie
      v
Express REST API
      +--> MongoDB (Mongoose)
      +--> Cloudinary / local uploads
```

Backend folders: `config`, `controllers`, `models`, `routes`, `middleware`, `utils`, `tests`.
Frontend folders: `components`, `context`, `pages`, `services`, `styles`, `utils`.

## Database Design

`User 1 ──────< Product`

- **User:** name, email (unique), password (bcrypt hash), timestamps
- **Product:** userId, productName, brand, category, purchaseDate, warrantyMonths, warrantyStartDate, warrantyExpiryDate, price, storeName, serialNumber, billUrl, warrantyDocumentUrl, notes, timestamps

## API Endpoints

Base URL: `http://localhost:5000/api`. State-changing requests need the header `X-Requested-With: XMLHttpRequest`.

| Method | Route | Description |
|---|---|---|
| POST | `/auth/register` | Register |
| POST | `/auth/login` | Login |
| GET | `/auth/me` | Current user |
| POST | `/auth/logout` | Logout |
| PUT | `/auth/profile` | Update profile |
| PUT | `/auth/password` | Change password |
| GET | `/products/categories` | List categories |
| POST | `/products` | Create product |
| GET | `/products` | List products (`search`, `category`, `status`, `sort`, `page`, `limit`) |
| GET | `/products/:id` | Get product |
| PUT | `/products/:id` | Update product |
| DELETE | `/products/:id` | Delete product |
| GET | `/dashboard/stats` | Dashboard statistics |

## Installation and Setup

**Prerequisites:** Node.js 18+, npm, MongoDB, optional Cloudinary account.

```bash
git clone https://github.com/<your-username>/<your-repository>.git
cd <your-repository>/digital-warranty-manager
npm run install:all
```

Create `server/.env`:

```text
MONGO_URI=mongodb://localhost:27017/digital-warranty-manager
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:5000
NODE_ENV=development
```

## Running the Application

```bash
npm run dev
```

Open http://localhost:5173

## Screenshots

### 1. Registration

New users create an account with name, email, and password. The password rule (at least 8 characters, with a letter and a number) is shown under the field.

<!-- drag 01_registration.jpeg here -->

### 2. Login

Registered users log in with email and password.

<!-- drag 02_login.jpeg here -->

### 3. Add Product

Enter product details, purchase date, warranty duration, price, store, serial number, and upload the bill and warranty document. The warranty expiry date is calculated automatically.

<!-- drag 03_add_product.jpeg here -->

### 4. Expiring Soon

Lists warranties ending within the next 30 days, with expiry date, days remaining, and status.

<!-- drag 04_expiring_soon.jpeg here -->

### 5. Dashboard

Shows total, active, expiring, and expired warranties, upcoming expirations, recently added products, status overview, and category summary.

<!-- drag 05_dashboard.jpeg here -->

## Testing

Automated warranty calculation tests (month addition, month-end clamping, leap years, status boundaries):

```bash
cd server
npm test
```

Manual tests covered registration and login, duplicate emails, product CRUD, document uploads, invalid files, search and filters, user data isolation, and responsive layouts.

## Code0 AI Development Experience

Code0 was used to run the backend and frontend and to check the project structure against the documented architecture. I confirmed both servers started, tried the main flows in the browser, and ran the automated tests to verify the results myself.

## Known Limitations

- Cloudinary files are not deleted when products are changed or removed
- No email or push notifications
- No password-reset workflow
- Expiring-soon period is fixed at 30 days
- Test coverage focuses mainly on warranty calculations

**Future improvements:** notifications, password reset and email verification, document previews, end-to-end tests, CI/CD.

## Conclusion

The project delivers a working full-stack application for tracking warranties securely, with server-side warranty calculation, document uploads, and a dashboard. It gave practical experience with REST API design, JWT cookie authentication, file uploads, date-edge-case testing, and deployment on Atlas, Render, and Vercel.
