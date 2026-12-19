# 6. Testing Documentation

## Automated Warranty Tests

Run:

```bash
cd digital-warranty-manager/server
npm test
```

Tests cover month addition, month-end clamping, leap years, year boundaries, UTC day calculations, and warranty status boundaries.

## Manual Authentication Tests

- Register with invalid data.
- Register and log in with valid data.
- Reject duplicate email addresses.
- Reject invalid credentials.
- Redirect protected routes after logout.

## Manual Product Tests

- Create a product without documents.
- Create a product with PDF and image documents.
- Edit purchase date or warranty duration.
- Upload oversized or invalid files.
- Delete a product after confirmation.
- Test search, filters, sorting, and pagination.

## Authorization Tests

- Log in as two users.
- Confirm one user cannot view or change another user's product.

## UI Tests

- Test desktop, tablet, and mobile layouts.
- Test forms, dialogs, navigation, and empty states.
- Confirm dashboard totals match product records.
