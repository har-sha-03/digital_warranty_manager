# 5. API Documentation

## Base URLs

- Local API: `http://localhost:5000/api`
- Health check: `GET /api/health`
- Frontend proxy: `http://localhost:5173/api`

## Authentication

Protected endpoints require the HTTP-only JWT cookie or a bearer token.

Non-safe requests require:

```http
X-Requested-With: XMLHttpRequest
```

## Authentication Endpoints

| Method | Route | Description |
|---|---|---|
| `POST` | `/auth/register` | Register |
| `POST` | `/auth/login` | Login |
| `GET` | `/auth/me` | Current user |
| `POST` | `/auth/logout` | Logout |
| `PUT` | `/auth/profile` | Update profile |
| `PUT` | `/auth/password` | Change password |

## Product Endpoints

| Method | Route | Description |
|---|---|---|
| `GET` | `/products/categories` | List categories |
| `POST` | `/products` | Create product |
| `GET` | `/products` | List products |
| `GET` | `/products/:id` | Get owned product |
| `PUT` | `/products/:id` | Update owned product |
| `DELETE` | `/products/:id` | Delete owned product |

Create and update requests use `multipart/form-data` and may include `bill` and `warrantyDocument`.

## Query Parameters

| Parameter | Description |
|---|---|
| `search` | Search name or brand |
| `category` | Filter category |
| `status` | `active`, `expiring`, or `expired` |
| `sort` | Purchase or expiry date sorting |
| `page` | Page number |
| `limit` | Records per page |

## Dashboard Endpoint

| Method | Route | Description |
|---|---|---|
| `GET` | `/dashboard/stats` | User-specific dashboard statistics |
