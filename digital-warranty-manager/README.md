# Digital Warranty Manager

A MERN stack web app for storing product warranty details, uploading invoices and warranty documents, and tracking expiry dates so you never miss a claim window.

## Features

- Register, log in and log out with JWT stored in an `httpOnly` cookie
- Protected routes on the frontend and the API
- Dashboard with live statistics from MongoDB: total, active, expiring soon, expired, recently added, upcoming expirations, category summary, status overview
- My Products: search by name or brand, filter by category and status, sort by purchase or expiry date, pagination
- Add, edit, view and delete products with PDF and image uploads (Cloudinary, or local disk in development)
- Warranty expiry date and status are calculated on the server and cannot be set by the client
- Expiring Soon page (next 30 days)
- Settings: update profile, change password, log out
- Responsive layout for desktop, tablet and mobile

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite, SCSS, Axios, React Router DOM, Lucide React |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB (Atlas in production) |
| Auth | JWT, bcryptjs, httpOnly cookie |
| Uploads | Multer (memory) + Cloudinary |
| Hosting | Vercel (client), Render (server), MongoDB Atlas |

## Folder structure

```
digital-warranty-manager/
├── client/
│   ├── index.html
│   ├── vite.config.js            # proxies /api and /uploads to the server in development
│   ├── vercel.json               # SPA rewrite for Vercel
│   └── src/
│       ├── assets/
│       ├── components/           # Layout, ProductForm, StatCard, StatusBadge, ConfirmDialog, ...
│       ├── context/              # AuthContext
│       ├── pages/                # Login, Register, Dashboard, Products, AddProduct,
│       │                         # EditProduct, ProductDetails, ExpiringSoon, Settings, NotFound
│       ├── services/             # api.js (Axios), auth/product/dashboard services
│       ├── styles/               # SCSS partials
│       ├── utils/                # constants and formatting helpers
│       ├── App.jsx
│       └── main.jsx
└── server/
    ├── config/                   # db.js
    ├── controllers/              # auth, product, dashboard
    ├── middleware/               # auth (JWT), csrf, error, upload
    ├── models/                   # User, Product
    ├── routes/
    ├── tests/                    # warranty calculation tests
    ├── utils/                    # warranty.js, validators.js, fileStorage.js, AppError.js
    ├── server.js
    └── .env.example
```

## Run locally

You need Node.js 18+ and a MongoDB database (local, or a free MongoDB Atlas cluster).

```bash
# 1. Server
cd server
npm install
cp .env.example .env        # then edit .env: set MONGO_URI and a long random JWT_SECRET
npm run dev                 # http://localhost:5000

# 2. Client (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

Open http://localhost:5173 and register an account.

In development, Cloudinary is optional. If the `CLOUDINARY_*` variables are empty, uploaded files are saved to `server/uploads/`.

Run the warranty calculation tests with `cd server && npm test`.

## Environment variables

**server/.env**

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random secret used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS, comma separated |
| `SERVER_URL` | Public API URL, used for locally stored file links |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials |

**client/.env** (production only): `VITE_API_URL=https://your-api.onrender.com/api`

## API

All routes except register, login and logout require the auth cookie.

| Method | Route | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Current user |
| POST | `/api/auth/logout` | Log out |
| PUT | `/api/auth/profile` | Update name and email |
| PUT | `/api/auth/password` | Change password |
| POST | `/api/products` | Create product (multipart: fields plus `bill` and `warrantyDocument` files) |
| GET | `/api/products` | List products. Query: `search`, `category`, `status` (active, expiring, expired), `sort`, `page`, `limit` |
| GET | `/api/products/:id` | Product details |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| GET | `/api/dashboard/stats` | Dashboard statistics |

## Warranty rules

Calculated on the server in UTC, in whole calendar days:

- **Expiry date** = purchase date + warranty months. Month ends are clamped (31 Jan + 1 month = 28 Feb, or 29 Feb in a leap year).
- **Active**: more than 30 days remaining.
- **Expiring soon**: 0 to 30 days remaining, inclusive.
- **Expired**: expiry date is before today.

Status is computed from today's date on every request and is never stored, so it cannot go stale or be edited by a user.

## Security notes

- Passwords are hashed with bcrypt (12 rounds); the hash is never returned by the API.
- The JWT lives in an `httpOnly` cookie (`secure` and `sameSite=none` in production).
- State-changing requests must send `X-Requested-With`, which blocks cross-site form posts (CSRF).
- Every product query is filtered by the logged-in user's id.
- Login and register are rate limited. Helmet adds security headers.
- Uploads are limited to 5 MB and to PDF, JPG, PNG and WEBP. The file signature is checked, not just the type the browser reports.

## Testing checklist

- [ ] Register with invalid data shows field errors; valid data lands on the dashboard
- [ ] Duplicate email shows an error
- [ ] Log out, then open `/dashboard`: redirected to login
- [ ] Add a product with a PDF invoice and an image warranty document
- [ ] Expiry date shown on the form matches the details page
- [ ] 31 Jan + 1 month gives 28 Feb (or 29 Feb in a leap year)
- [ ] A product that expires in 30 days shows Expiring Soon; in 31 days shows Active; yesterday shows Expired
- [ ] Search, category filter, status filter, sort and pagination work together
- [ ] Edit a product and change the duration: expiry date updates
- [ ] Delete asks for confirmation and removes the product
- [ ] Dashboard numbers match the products list
- [ ] A second account cannot see or open the first account's products (404)
- [ ] Layout works at desktop, tablet and phone widths

## Deployment

**1. Database (MongoDB Atlas).** Create a free cluster, add a database user, and allow network access (0.0.0.0/0 is simplest for Render). Copy the connection string.

**2. Backend (Render).** Create a Web Service from your GitHub repo.
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Environment: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL, no trailing slash), `CLOUDINARY_*`

**3. Frontend (Vercel).** Import the repo.
- Root directory: `client`
- Framework preset: Vite
- Environment: `VITE_API_URL=https://<your-render-service>.onrender.com/api`

Then set `CLIENT_URL` on Render to the final Vercel URL and redeploy the server.

**Notes**
- Render's free tier sleeps when idle, so the first request after a pause can take about 30 seconds.
- Without Cloudinary, files are saved on the server's disk, which Render wipes on every deploy. Set the Cloudinary variables in production.
- Files stored in Cloudinary are not removed when a product is deleted. Locally stored files are.
