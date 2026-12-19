# 3. System Architecture

## Architecture Overview

```text
React Frontend
      |
      | Axios and HTTP-only cookie
      v
Express REST API
      |
      +--> MongoDB through Mongoose
      |
      +--> Cloudinary or local uploads
```

## Frontend

The frontend is organized into:

- `components/`
- `context/`
- `pages/`
- `services/`
- `styles/`
- `utils/`

Vite proxies `/api` and `/uploads` to Express during local development.

## Backend

| Area | Responsibility |
|---|---|
| `config/` | MongoDB connection |
| `controllers/` | Business logic |
| `models/` | Mongoose schemas |
| `routes/` | REST endpoint definitions |
| `middleware/` | Authentication, CSRF, uploads, and errors |
| `utils/` | Validation, warranty calculations, and file storage |
| `tests/` | Warranty calculation tests |
