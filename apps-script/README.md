# POIENCE enquiry endpoint: setup (about 15 minutes)

The website form posts to a small Google Apps Script. It stores each enquiry as one row in a private Google Sheet and emails the right team. There is no separate backend or admin dashboard: the team works from the Sheet.

## 1. Create the Sheet and script
1. Sign in with the POIENCE Google account and create a new Google Sheet named **POIENCE Enquiries**. Keep it private (do not share the link publicly).
2. In the Sheet, open **Extensions > Apps Script** and replace the contents of `Code.gs` with the file `apps-script/Code.gs` from this project.
3. Open **Project Settings > Script properties** and add:
   | Property | Value |
   |---|---|
   | `INFO_EMAIL` | **required.** The main Info inbox. Also the fallback for any inbox below that is empty |
   | `SUPPORT_EMAIL` | existing owner / tenant support |
   | `MAINTENANCE_EMAIL` | property maintenance requests |
   | `ENQUIRY_EMAIL` | product enquiries, service provider registration, business partnership, general enquiries |
   | `OWNER_EMAIL` | owner registration, property assessment, property management (and exit valuation from owners) |
   | `TENANT_EMAIL` | tenant home requirements, notice period, Earn While You Exit (and exit valuation from tenants) |
   | `SHEET_ID` | optional. Only needed if the script is not attached to the Sheet |
4. Run the function `checkSetup` once and approve the permissions (Sheets and Gmail send). It only logs the settings, and sends nothing.

## 2. Deploy
1. **Deploy > New deployment > Web app**.
2. *Execute as*: **Me**. *Who has access*: **Anyone**.
3. Copy the **Web app URL** (it ends in `/exec`).
4. Paste it into `assets/js/config.js` as `ENQUIRY_ENDPOINT`, then publish the site.
5. Every time you change `Code.gs`, use **Deploy > Manage deployments > Edit > New version**, otherwise the live URL keeps running the old code.

Each enquiry is sent to **one** inbox only, chosen by its type (the table above). The routing list is `ROUTES` at the top of `Code.gs`: to change where a type goes, edit that list and publish a new version.

## 3. Test before launch (do all of these)
- [ ] Submit a **new owner** enquiry: one row appears, the thank-you page opens, and the team emails arrive (both addresses).
- [ ] Submit one enquiry of **each kind** (owner, tenant, maintenance, support, product/general): each reaches only its own inbox, and nothing is sent to the others.
- [ ] Leave one inbox property empty and submit its kind: it arrives in the Info inbox instead (nothing is lost).
- [ ] Give an email address: the customer acknowledgement arrives.
- [ ] Double-click Send: still only one row.
- [ ] Type `=1+1` as the name: the Sheet shows the text, not a calculated value.
- [ ] Turn the endpoint off or break the URL: the form must show the failure message, never a fake success.

## How the website protects the form
- Server-side validation of every field and of the enquiry type list.
- Hidden honeypot field plus a minimum fill time to stop simple bots.
- A one-time key per page load, so repeated sends add no extra row.
- Values starting with `= + - @` are stored as plain text (no spreadsheet formula injection).
- No keys or emails are stored in the website code. The browser only knows the public `/exec` URL.

## Using the Sheet
Use a filter view on **Customer relationship** (New / Existing) and **Enquiry type**. Update the **Enquiry status** column by hand: New Enquiry, Contacted, Requirement Confirmed, Assessment/Inspection Scheduled, Quotation Shared, Awaiting Approval, Service Confirmed, In Progress, Completed, Closed.

## Sheet tabs (current layout)

Two tabs, created by `setupSheets()` (run once): **Owner Leads** and **Tenant Leads**. Tenant enquiries (find a home, notice period, Earn While You Exit, existing tenant support) go to Tenant Leads; owner enquiries and existing owner support go to Owner Leads. Exit valuation, maintenance, products and general questions follow the "I am a" answer (Tenant -> Tenant Leads, otherwise Owner Leads). The Enquiry type column says exactly what each enquiry was. Each tab has Status (dropdown), Assigned to, Follow-up date and Notes columns for the team. `testSubmission()` sends one test row and one test email.
