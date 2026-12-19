# Digital Warranty Manager

A secure MERN web application to store products, warranty durations, purchase documents, and expiry information in one account-based system.

**Developer:** Harshavarthini P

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

## System Architecture

The application follows the MERN stack architecture.

```text
                USER
                  |
                  v
          React Frontend
                  |
                  |
          Axios HTTP Requests
                  |
                  v
          Express REST API
                  |
          JWT Authentication
                  |
          -------------------
          |                 |
          v                 v
       MongoDB         File Storage
      (Mongoose)       (Cloudinary /
                        Local Disk)
```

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

### Before you start

Make sure MongoDB is running and that `server/.env` has your `MONGO_URI` and `JWT_SECRET` set.

### Option A: Run everything with one command

From the `digital-warranty-manager` folder:

```bash
npm run dev
```

This starts the API and the web app together.

### Option B: Run backend and frontend separately

Open two terminals.

**Terminal 1: API server**

```bash
cd digital-warranty-manager/server
npm run dev
```

The API runs on `http://localhost:5000`.

**Terminal 2: React client**

```bash
cd digital-warranty-manager/client
npm run dev
```

The app opens on `http://localhost:5173`.

### Check that it works

| Check | How |
|---|---|
| API is up | Visit `http://localhost:5000/api/health` |
| App is up | Visit `http://localhost:5173` and register a new account |
| Tests pass | Run `npm test` inside the `server` folder |

> Keep your `.env` file private and use a strong, unique `JWT_SECRET` in production.

## Screenshots

### 1. Registration

New users create an account with name, email, and password. The password rule (at least 8 characters, with a letter and a number) is shown under the field.

<img width="1794" height="889" alt="Screenshot_19-12-2026_151937_localhost" src="https://github.com/user-attachments/assets/a82df37f-838a-4bac-9aa9-b7964ccaa748" />

### 2. Login

Registered users log in with email and password.

<img width="1906" height="948" alt="Screenshot_19-12-2026_15214_localhost" src="https://github.com/user-attachments/assets/f9c53abf-df22-44b0-a7a8-1c84135b6ed9" />


### 3. Add Product

Enter product details, purchase date, warranty duration, price, store, serial number, and upload the bill and warranty document. The warranty expiry date is calculated automatically.

<img width="1794" height="1009" alt="Screenshot_19-12-2026_153851_localhost" src="https://github.com/user-attachments/assets/3caeb49f-0222-4adc-96ad-dfe3d77cb7d6" />


### 4. Expiring Soon

Lists warranties ending within the next 30 days, with expiry date, days remaining, and status.

<img width="1794" height="889" alt="Screenshot_19-12-2026_153953_localhost" src="https://github.com/user-attachments/assets/4e933e17-d5b6-4d01-af41-d2f26204700e" />


### 5. Dashboard

Shows total, active, expiring, and expired warranties, upcoming expirations, recently added products, status overview, and category summary.

<img width="1794" height="889" alt="Screenshot_19-12-2026_154127_localhost" src="https://github.com/user-attachments/assets/9a9dc88d-22f0-4973-8643-42c580d45056" />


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
