# TODO (EduChain)

## Implement dummy/sample dashboard fallbacks (dev mode)
- [x] Inspect Student/Institute/Admin dashboards and confirm routing flow.
- [x] Add dummy/sample fallback data to **Student Dashboard** when API calls fail.
- [x] Add dummy/sample fallback data to **Admin Dashboard** when `/admin/dashboard` fails.

- [ ] Re-run frontend checks for:
  - [ ] Student login → `/student/dashboard` shows dummy data if Mongo down
  - [ ] Admin login → `/admin/dashboard` shows dummy data if Mongo down
  - [ ] Institute login remains unchanged (already has dummy fallback)

