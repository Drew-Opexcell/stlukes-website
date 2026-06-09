# Deploy the form handler (one time, ~2 min)

This is the same setup the reapp site uses. It makes the contact, prayer, and
serve forms send a branded email to the office and log each submission to the
sheet, with no email app opening for the visitor.

## Steps

1. Open the content sheet: https://docs.google.com/spreadsheets/d/1eQdi_cnIBEg2jKa5_eMP4ndlofyYtHKYhBT_W-izMEo/edit
   (Deploy under the account that owns this sheet. Submissions are logged to a
   separate PRIVATE sheet owned by that same account, not this public one.)
2. **Extensions -> Apps Script.**
3. Delete whatever is in `Code.gs`, then paste the entire contents of [apps-script-form-handler.gs](apps-script-form-handler.gs).
4. Set `NOTIFY_TO` near the top:
   - Testing: `drew@bradthomasdisability.com` (already set)
   - Launch: `churchoffice@stlukeslutheranchurch.org`
5. Save (Ctrl+S).
6. In the function dropdown pick **authorize**, click **Run** once. Approve the permission prompt (it needs Sheets + send email). This is a one-time grant.
7. **Deploy -> New deployment.** Gear icon -> **Web app**. Set:
   - Description: `St. Luke's form handler`
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then copy the **Web app URL** (ends in `/exec`).
8. Paste that URL into [scripts/site.js](../scripts/site.js), replacing `__APPS_SCRIPT_EXEC_URL__` in the `FORM_ENDPOINT` line.

That's it. Submit a test from the site and a row appears in the `submissions`
tab and an email lands in `NOTIFY_TO`.

## Updating the code later

Paste the new code, Save, then **Deploy -> Manage deployments -> pencil ->
Version: New version -> Deploy.** The URL stays the same, no need to re-paste it.

## Notes

- Emails send **from the Google account that deployed the script**. To have them
  come from the church, deploy under a church Google account.
- The sender name is intentionally not overridden (Apps Script silently fails on
  the `name:` option without extra scopes), so the From shows the deploying
  account's name.
- Switch `NOTIFY_TO` to `churchoffice@stlukeslutheranchurch.org` before launch.
- Submissions log to the PRIVATE sheet `1u4Hl55t7WXWiVQurJAf3DsJHvVZXw-Vv17rMwPq96n0`
  (NOT the public content sheet, so prayer requests stay private). To let the
  office see the log, share that private sheet with them; do not make it public.
