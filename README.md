## Live Demonstration

- Frontend: https://smart-placement-tracker-1-sxba.onrender.com/
- Backend: https://smart-placement-tracker-vtui.onrender.com/

## Functional Testing

| Test Case | Result |
|---|---|
| Add application | Passed |
| Retrieve applications | Passed |
| Update application status | Passed |
| Delete application | Passed |
| Search by company and role | Passed |
| Filter by application status | Passed |
| Dashboard analytics | Passed |
| Database persistence | Passed |
| Live frontend-backend integration | Passed |

## Known Limitations

- User authentication is not currently implemented.
- The deployed application is intended for demonstration using sample data only.
- Render's free hosting may introduce initial loading delays.
- Automated deadline notifications are not implemented.

## CodeZero (Code0) AI-Assisted Development

CodeZero AI IDE by Frigga Labs was used to review the application, identify improvements and generate test scenarios.

| Activity | Purpose | Outcome |
|---|---|---|
| Backend Code Review | Analyze backend architecture and CRUD operations | Identified security and architectural improvements |
| Input Validation Review | Review frontend and backend validation | Recommended schema validation and field-level error messages |
| Error Handling Review | Analyze API and database error handling | Recommended centralized error handling and appropriate HTTP status codes |
| Test Case Generation | Generate functional and negative test scenarios | Generated structured test cases for application testing |

### CodeZero Configuration

- Extension: CodeZero AI IDE
- Publisher: Frigga Labs
- Version: 2.3.5
- Development Environment: Visual Studio Code
- AI Provider: OpenRouter

CodeZero was used for code analysis, improvement recommendations and test planning. The review activities did not modify source files. Recommended improvements and generated test cases require separate implementation and verification.