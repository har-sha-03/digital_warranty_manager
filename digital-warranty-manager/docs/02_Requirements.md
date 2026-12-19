# 2. Requirements

## Functional Requirements

- A visitor can register and log in.
- A user can update profile information and change passwords.
- A user can create, view, edit, search, filter, sort, and delete owned products.
- A product requires name, brand, category, purchase date, and warranty duration.
- Warranty duration must be between 1 and 120 whole months.
- Purchase dates cannot be future dates.
- Uploaded documents are optional.
- The dashboard and expiring-soon view show ownership-scoped records.

## Warranty Status

- Active: more than 30 days remain.
- Expiring: zero through 30 days remain.
- Expired: fewer than zero days remain.
- Status is calculated by the server and not stored or accepted from clients.

## Non-Functional Requirements

- Passwords are bcrypt-hashed.
- Authentication uses an HTTP-only cookie.
- Product operations are restricted to the owning user.
- State-changing API calls require `X-Requested-With: XMLHttpRequest`.
- Uploads are limited to 5 MB and two files per request.
- Uploaded files must be PDF, JPG, PNG, or WEBP.
