# FORMA INTERIORS — React + Google Sheets Enquiry Integration Guide

This project includes a React + Vite interior design website with direct, verified lead capture into a company-owned Google Spreadsheet via **Google Apps Script** — requiring zero backend servers, zero database costs, and zero exposed Google credentials in frontend code.

---

## Architecture Overview

```
Visitor fills EnquiryForm (/contact)
  → Client validation (Required fields, Email, Indian Mobile +91, Privacy Consent, Honeypot)
  → src/services/googleSheetsService.ts (reads VITE_GOOGLE_SCRIPT_URL from src/config/environment.ts)
  → POST (Content-Type: text/plain;charset=utf-8, mode: 'cors', redirect: 'follow')
  → Google Apps Script Web App (google-apps-script/Code.gs)
  → Server validation + Duplicate/Rate-limit check + LockService
  → Appends row to Interior_Design_Leads → Website_Enquiries
  → Returns readable JSON { success: true, leadId, submissionDate, rowNumber }
  → React displays verified confirmation & resets form (or preserves inputs on error)
```

### Why `Content-Type: text/plain;charset=utf-8` (and NOT `no-cors`)?
- Google Apps Script Web Apps do **not** handle browser `OPTIONS` preflight requests triggered by `application/json`.
- Sending `Content-Type: text/plain;charset=utf-8` with JSON body is a CORS **simple request**, allowing `mode: 'cors'` so the browser can actually **read and verify** the JSON response returned by `ContentService.createTextOutput(...)`.
- We deliberately **avoid** `mode: 'no-cors'` because `no-cors` produces an opaque response where JavaScript cannot tell if the submission succeeded, failed validation, or hit a permissions error.

---

## Step-by-Step Google Sheets & Apps Script Setup

### Step 1: Create the Google Spreadsheet
1. Sign into the **company Google account** at [sheets.google.com](https://sheets.google.com).
2. Create a new blank spreadsheet and name it:
   `Interior_Design_Leads`
3. Copy its **Spreadsheet ID** from the browser URL:
   `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`

### Step 2: Create the Worksheet & Column Headers
1. Rename the default tab (`Sheet1`) to:
   `Website_Enquiries`
2. Add these exact 12 headers in Row `1` (`A1:L1`):
   1. `Lead ID`
   2. `Submission Date`
   3. `Customer Name`
   4. `Email`
   5. `Phone Number`
   6. `Location`
   7. `Project Type`
   8. `Budget Range`
   9. `Expected Timeline`
   10. `Message`
   11. `Lead Source`
   12. `Submission Status`

*(Note: `Code.gs` will also auto-create and style this header row if `Website_Enquiries` is empty.)*

### Step 3: Open Google Apps Script
1. Inside `Interior_Design_Leads`, click **Extensions → Apps Script**.
2. Delete any boilerplate code inside `Code.gs`.

### Step 4: Add the Apps Script Implementation
Copy the full contents of [`google-apps-script/Code.gs`](google-apps-script/Code.gs) into the Apps Script editor.

### Step 5: Configure the Spreadsheet ID
In `Code.gs`, either:
- Paste your copied Spreadsheet ID into `var SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';`, **or**
- Leave `SPREADSHEET_ID = ''` if you opened Apps Script directly from **Extensions → Apps Script** inside `Interior_Design_Leads` (bound script).

Click **Save** (`Ctrl + S`).

### Step 6: Deploy as a Web App
1. Click **Deploy → New deployment** (top right).
2. Click the gear icon next to **Select type** and choose **Web app**.
3. Fill in:
   - **Description**: `FORMA Interiors Lead Capture v1`
   - **Execute as**: `Me (<your-company-email>)`
   - **Who has access**: `Anyone` *(required so public website visitors can submit without logging into Google)*

### Step 7: Authorize Permissions
1. Click **Deploy** → **Authorize access**.
2. Choose your company Google account.
3. If Google shows *"Google hasn't verified this app"*, click **Advanced → Go to ... (unsafe) → Allow** (this is your own private script accessing your own spreadsheet).

### Step 8: Copy the Web App Deployment URL
Copy the generated **Web app URL**, which looks like:
```
https://script.google.com/macros/s/AKfycbxxxxxxxxxxxxxxxxxxxxxxxx/exec
```
*(You can open that URL in a browser tab first — it should return `{"status":"ok", ...}`.)*

### Step 9: Add the URL to `.env`
Create a `.env` file in the project root (copied from `.env.example`):
```env
VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```
Restart your Vite dev server (`npm run dev`) after editing `.env`.

### Step 10: Test Form Submission
1. Open the website and navigate to **Contact** (`/contact`).
2. Verify the status badge reads **Google Sheets Connected**.
3. Submit a valid enquiry and confirm the green confirmation banner shows a server-generated `Lead ID` (`LD-YYYYMMDD-XXXX`).

### Step 11: Verify Spreadsheet Columns
Open `Interior_Design_Leads` → `Website_Enquiries` and verify that the new row appears with every field mapped to the exact column (`A` through `L`).

---

## Updating the Deployment After Code Changes
Whenever you edit `Code.gs` in Google Apps Script:
1. Save the file (`Ctrl + S`).
2. Click **Deploy → Manage deployments**.
3. Click the **Edit (pencil)** icon on your active Web App deployment.
4. Change **Version** dropdown to **New version** (important — saving alone does not update the live `/exec` URL!).
5. Click **Deploy**. Your existing `VITE_GOOGLE_SCRIPT_URL` remains the same.

---

## Key React Files
- `src/config/environment.ts` — Reads `VITE_GOOGLE_SCRIPT_URL`.
- `src/services/googleSheetsService.ts` — Handles `fetch` POST submission, timeout, JSON parsing, and honest error/verification reporting.
- `src/components/forms/FormInput.tsx` & `src/components/forms/FormSelect.tsx` — Reusable styled form fields.
- `src/components/forms/EnquiryForm.tsx` — Full 9-field enquiry form with validation, honeypot spam trap, double-submit lock, toast notifications, and state preservation on error.
- `src/pages/website/ContactPage.tsx` — Hosts `EnquiryForm`.

---

## Security & Public Endpoint Limitations
1. **Public Web App URL**: Because the Apps Script URL accepts anonymous `POST` requests from browsers (`Who has access: Anyone`), anyone inspecting network traffic can see the endpoint URL. Company Google credentials and Spreadsheet edit permissions are **never** exposed — only the `doPost` validation handler runs.
2. **Basic Protections Included**:
   - Hidden honeypot field (`websiteUrl`) checked on both client and server.
   - Server-side field, email, Indian mobile regex, and formula-injection sanitization (`=`, `+`, `-`, `@` prefix escaping).
   - 5-minute duplicate submission guard + per-email rate limiting via `CacheService`.
   - Concurrency protection via `LockService.getScriptLock()`.
3. **Production Recommendation**: For high-traffic public sites or stronger bot protection, pair this form with **Cloudflare Turnstile** or **Google reCAPTCHA v3** and verify the token inside `doPost(e)` before calling `sheet.appendRow(...)`.

---

## Testing Checklist
- [ ] Submit a valid enquiry → Confirmed banner with `LD-...` Lead ID + new row in `Website_Enquiries`.
- [ ] Submit with missing required fields → Inline field errors, no request sent.
- [ ] Submit invalid email (`user@bad`) → Inline email validation error.
- [ ] Submit invalid phone (`12345`) → Inline Indian mobile validation error.
- [ ] Rapidly click Submit twice → Button disabled + `inFlightRef` lock prevents duplicate request.
- [ ] Submit two different enquiries → Both appear as separate rows (`Row 2`, `Row 3`), never overwriting.
- [ ] Verify column mapping (`Lead ID` in Col A through `Submission Status` in Col L).
- [ ] Test on mobile viewport & desktop viewport.
- [ ] Test on your deployed production domain (e.g., Vercel/Netlify) with `VITE_GOOGLE_SCRIPT_URL` configured in hosting environment variables.
