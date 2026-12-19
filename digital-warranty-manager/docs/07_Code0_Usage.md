# 7. Code0 Usage

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB
- Modern web browser
- Optional Cloudinary account

## Install

From `digital-warranty-manager/`:

```bash
npm run install:all
```

## Server Environment

Create `server/.env`:

```text
MONGO_URI=mongodb://localhost:27017/digital-warranty-manager
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:5000
NODE_ENV=development
```

## Run Locally

```bash
npm run dev
```

Open `http://localhost:5173`.

## Production

- MongoDB: MongoDB Atlas
- API: Render
- Frontend: Vercel
- Set `VITE_API_URL` in the client environment.
- Set MongoDB, JWT, CORS, and Cloudinary variables in the server environment.
