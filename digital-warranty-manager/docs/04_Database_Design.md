# 4. Database Design

## Database

The application uses MongoDB with Mongoose.

## User Collection

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | Generated identifier |
| `name` | String | 2 to 60 characters |
| `email` | String | Unique, lowercase |
| `password` | String | Bcrypt hash |
| `createdAt` | Date | Timestamp |
| `updatedAt` | Date | Timestamp |

## Product Collection

| Field | Type | Rules |
|---|---|---|
| `_id` | ObjectId | Generated identifier |
| `userId` | ObjectId | Required owner reference |
| `productName` | String | 2 to 100 characters |
| `brand` | String | Maximum 60 characters |
| `category` | String | Required category |
| `purchaseDate` | Date | Required |
| `warrantyMonths` | Number | Integer from 1 to 120 |
| `warrantyStartDate` | Date | Server-calculated |
| `warrantyExpiryDate` | Date | Server-calculated |
| `price` | Number | Zero or greater |
| `storeName` | String | Maximum 100 characters |
| `serialNumber` | String | Maximum 100 characters |
| `billUrl` | String | Optional upload URL |
| `warrantyDocumentUrl` | String | Optional upload URL |
| `notes` | String | Maximum 1000 characters |
| `createdAt` | Date | Timestamp |
| `updatedAt` | Date | Timestamp |

## Relationship

```text
User 1 ──────< Product
```
