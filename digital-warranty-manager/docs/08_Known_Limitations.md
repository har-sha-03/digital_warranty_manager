# 8. Known Limitations

## Current Limitations

- Cloudinary files are not deleted when products are changed or removed.
- Local uploads are not durable on ephemeral hosting.
- No email or push notifications are implemented.
- The expiring-soon period is fixed at 30 days.
- Dashboard values are calculated on request.
- No password-reset workflow is implemented.
- No role-based administration is implemented.
- Product sharing between users is not implemented.
- Automated coverage is primarily focused on warranty calculations.

## Operational Risks

- Render's free tier may sleep and delay initial responses.
- MongoDB Atlas access must allow the deployed API.
- CORS and cookie settings must match production domains.
- Changing `JWT_SECRET` invalidates existing sessions.
- Production cookies require HTTPS and matching cross-site settings.

## Future Improvements

- Email or push notifications
- Password reset and email verification
- Cloudinary asset deletion
- Refresh tokens or server-side session revocation
- Document previews and thumbnails
- Integration and end-to-end tests
- CI/CD pipeline
