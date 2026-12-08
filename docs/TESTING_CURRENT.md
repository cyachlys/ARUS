# ARUS — Current Manual Regression Checklist

Use this checklist on the deployed build and record actual results. Do not mark tests passed unless they were run on the target environment.

## A. Authentication and roles

- [ ] New User signup follows the configured email-confirmation behavior.
- [ ] User can sign in and is routed to the User dashboard.
- [ ] Admin account is routed to the Admin dashboard.
- [ ] SAR account is routed to the SAR dashboard.
- [ ] A normal User cannot access Admin/SAR data by changing client-side UI state.
- [ ] Logout confirmation offers No/Yes; No keeps the session, Yes signs out.
- [ ] Refreshing a signed-in session restores the correct account and role.

## B. Emergency Help Request (rescue workflow)

- [ ] User submits an Emergency Help Request with valid address/details.
- [ ] User can attach up to 3 supported photos; selected photos can be removed before submission.
- [ ] Duplicate rapid submissions are prevented.
- [ ] User sees only their own help requests.
- [ ] Admin can view and resolve requests using the authorized workflow.
- [ ] SAR can view rescue requests and progress through assigned → on_the_way → in_progress → handled.
- [ ] User sees status progress for their own request.
- [ ] SAR can enable/disable GPS sharing; User sees the latest location and timestamp when available.
- [ ] GPS stale/unavailable state is not presented as live.

## C. Community Flood Report (preparedness workflow)

- [ ] User submits a Community Flood Report separately from an Emergency Help Request.
- [ ] New report is pending and visible to Admin.
- [ ] SAR cannot see a pending or unshared report.
- [ ] Admin can verify or reject a report.
- [ ] A verified report is still hidden from SAR until Admin explicitly shares it.
- [ ] After explicit sharing, SAR sees the report as read-only preparedness information.
- [ ] Community Flood Reports do not have rescue accept/start/complete controls.

## D. Shared sensor and thresholds

- [ ] Admin changes water level/rain state and the change appears in other signed-in sessions.
- [ ] Admin threshold changes persist after refresh and re-login.
- [ ] Threshold changes synchronize to User and SAR sessions without manual refresh.
- [ ] Invalid threshold values and invalid order are rejected.
- [ ] User and SAR cannot write threshold values directly.

## E. Admin operations and shared information

- [ ] Admin can create/update/delete shelters; User and SAR can view shelters.
- [ ] Admin can create a manual alert and it appears in alert history for authorized roles.
- [ ] Alert sound activation works after a user gesture; mute/stop works.
- [ ] BMKG forecast panel loads and is labelled as forecast information, not a live water sensor.
- [ ] Failed network/database operations show a useful error and allow retry where applicable.

## F. Security and evidence

- [ ] User cannot read another user's help request or private evidence.
- [ ] SAR sees evidence only for rescue requests and verified/shared community reports as permitted by policy.
- [ ] User/SAR cannot alter protected profile role or safety fields.
- [ ] No service-role key or other privileged secret appears in browser source, build output, or repository.
- [ ] `.env` is not included in source ZIPs or commits.

## G. Responsive and release checks

- [ ] Main User, Admin and SAR screens work at phone and desktop widths.
- [ ] Bottom navigation and dialogs do not cover important content.
- [ ] Browser console has no critical runtime errors.
- [ ] Supabase requests complete without unexpected 401/403/500 errors.
- [ ] Production build succeeds with `npm ci` and `npm run build`.
- [ ] Production URL, release identifier, test date and known issues are recorded.
