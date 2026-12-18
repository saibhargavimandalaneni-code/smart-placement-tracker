## Authentication and Security

- User registration and login using JWT authentication.
- Password hashing using bcrypt.
- User-specific application tracking.
- Protected CRUD API endpoints.
- Input validation and allowed field filtering.
- Helmet security headers, restricted CORS and authentication rate limiting.

## Testing

- User registration and login verified.
- Logout and database persistence verified locally.
- Separate user dashboards verified.
- Unauthenticated API requests blocked.
- Cross-user update and delete protection reviewed in source code.
- Production deployment and login verified.

## Live Deployment

- Frontend: https://smart-placement-tracker-1-sxba.onrender.com/
- Backend: https://smart-placement-tracker-vtui.onrender.com/

## AI-Assisted Development

CodeZero AI was used for code review, security recommendations and test case preparation.

## Known Limitations

- Login sessions reset on page refresh.
- Render free-tier services may experience cold-start delays.
- Further security and cross-user API testing is recommended before production use.