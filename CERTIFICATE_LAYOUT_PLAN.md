# NDT Certificate — New Layout Plan

## Overview

This document describes the new NDT certificate layout for student test results.
The certificate is generated in two ways:

| Mode | File | Trigger |
|---|---|---|
| **PDF (email)** | `src/utils/generateCertificatePDF.js` | Admin clicks "Release & Send" |
| **Web (print page)** | `NIIT_SOFT_FRONTEND/src/pages/student/tests/TestCertificatePrintPage.tsx` | Student opens `/student/tests/:id/certificate` |

---

## Certificate Layout Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│                        ┌──────────┐                                 │
│                        │   NIIT   │   ← Logo (centered, ~80px)     │
│                        │   LOGO   │                                 │
│                        └──────────┘                                 │
│                                                                     │
│  ┌────────────────────────┬──────────────────────────────────────┐  │
│  │ Date of Certification  │  19 January 2026                     │  │
│  ├────────────────────────┼──────────────────────────────────────┤  │
│  │ Date of Expiration     │  19 January 2029                     │  │
│  ├────────────────────────┼──────────────────────────────────────┤  │
│  │ Certification Number   │  NIIT/CERT/NIIT/2026/001             │  │
│  └────────────────────────┴──────────────────────────────────────┘  │
│                                                                     │
│  ─────────────────────────────────────────────────────────────────  │
│          NATIONAL INDUSTRIAL INSPECTION AND TRAINING                │
│                       NDT CERTIFICATE                               │
│  ─────────────────────────────────────────────────────────────────  │
│                                                                     │
│  This is to certify that the individual named below has             │
│  successfully completed experience, training and examination        │
│  requirements in accordance with the provisions of M/s National    │
│  Industrial Inspection and Training's NDT written practice for      │
│  the Qualification and Certification of NDT personnel               │
│  NIIT/WP03 Rev. 03.                                                 │
│                                                                     │
│  Name of Individual :   MR. STUDENT FULL NAME                      │
│                         ──────────────────────                      │
│                                                                     │
│  Is hereby to performed the following Nondestructive Testing        │
│  Method(s)                                                          │
│                                                                     │
│  ┌─────────────────┬───────────┬────────────────┬──────────────┐   │
│  │   NDT Method    │ NDT Level │  NDT Technique │ Limitations  │   │
│  │     (35%)       │   (20%)   │    (25%)       │   (20%)      │   │
│  ├─────────────────┼───────────┼────────────────┼──────────────┤   │
│  │ Magnetic        │ Level II  │                │              │   │
│  │ Particle Testing│           │                │              │   │
│  └─────────────────┴───────────┴────────────────┴──────────────┘   │
│                                                                     │
│  This company written practice intends to meet or exceed the       │
│  requirements of ASNT published document SNT-TC-1A: 2024 as it     │
│  applied to NDT performed by this company.                          │
│                                                                     │
│                  ┌────────────────────────────────────────────┐    │
│                  │    Certificate of Certifying Authority      │    │
│                  │  ────────────────────────────────────────  │    │
│                  │                                            │    │
│                  │  [signature]        [signature]            │    │
│                  │  ──────────────     ──────────────         │    │
│                  │  Mr. R.K. Laher     Mr. Bajram T. Kadam    │    │
│                  │  Designated         (ASNT Level III)       │    │
│                  │  Level III          Cert No: 211280        │    │
│                  │  (NIIT National                            │    │
│                  │  Industrial Insp.                          │    │
│                  │  and Training)                             │    │
│                  └────────────────────────────────────────────┘    │
│                                                                     │
│  ─────────────────────────────────────────────────────────────────  │
│   3rd Floor Plot No. P&T 12/B, Behind BREL Office, MIDC,           │
│   Ambarnath - 421506                                                │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Section-by-Section Data Sources

### Section 1 — Logo
| Property | Value |
|---|---|
| Source | `/public/logo.png` (backend) or `NIIT_SOFT_FRONTEND/public/logo.png` |
| Status | ✅ Working |

---

### Section 2 — Info Table

| Field | Source | Status |
|---|---|---|
| Date of Certification | `submission.submittedAt` formatted as `DD Month YYYY` | ✅ Done |
| Date of Expiration | `submission.submittedAt + 3 years` | ✅ Done |
| Certification Number | `NIIT/CERT/NIIT/{year}/{seq}` — seq from trailing digits of `submission.submissionId` | ✅ Done |

**Certification Number Algorithm:**
```js
const m = String(submission.submissionId).match(/(\d+)$/);
const seq = m ? String(parseInt(m[1], 10)).padStart(3, '0') : '001';
const certNo = `NIIT/CERT/NIIT/${issuedAt.getFullYear()}/${seq}`;
// Example: NIIT/CERT/NIIT/2026/001
```

---

### Section 4 — Title Block
| Content | Status |
|---|---|
| `NATIONAL INDUSTRIAL INSPECTION AND TRAINING` | ✅ Static text |
| `NDT CERTIFICATE` | ✅ Static text |

---

### Section 6 — Name Line

| Field | Source | Status |
|---|---|---|
| Student Name | `student.fullName` → prefixed `MR. ` + `.toUpperCase()` | ✅ Done |

> **Note:** Currently hardcoded as `MR.` prefix for all students.
> TODO: Add gender field to Student model and use `MR.` / `MS.` accordingly.

---

### Section 8 — NDT Methods Table

| Column | Source | Status |
|---|---|---|
| NDT Method | `test.questionPaper.subject` | ⚠️ Backend fix needed (see below) |
| NDT Level | Hardcoded `'Level II'` | ⚠️ Should come from admission/course data |
| NDT Technique | Empty | ⚠️ No data source yet |
| Limitations | Empty | ⚠️ No data source yet |

**Backend Fix Required — populate `subject` in `getTestResultService`:**
```js
// In assignedTestService.js → getTestResultService (or equivalent)
// Add 'subject' to the questionPaper populate fields:
.populate("questionPaper", "title paperId totalMarks passingMarks difficulty subject")
```

---

### Section 10 — Certifying Authority Box
| Content | Status |
|---|---|
| Mr. R.K. Laher / Designated Level III | ✅ Static text |
| Mr. Bajram T. Kadam / ASNT Level III / Cert No: 211280 | ✅ Static text |

---

### Section 12 — Footer
| Content | Status |
|---|---|
| `3rd Floor Plot No. P&T 12/B, Behind BREL Office, MIDC, Ambarnath - 421506` | ✅ Static text |

---

## Email Flow (PDF Certificate)

```
Admin clicks "Release & Send"
        │
        ▼
POST /assigned-tests/:id/release-result
        │
        ▼
assignedTestService.releaseResultService()
  ├── Atomic findOneAndUpdate { isResultReleased: { $ne: true } }
  │     → Prevents duplicate sends even on simultaneous requests
  ├── Find all TestSubmission where { isPassed: true }
  └── For each passed student:
        ├── Find Student by ID
        ├── generateCertificatePDF({ student, test, submission })
        │     → Returns Buffer (PDFKit A4 portrait)
        └── sendTestCertificateEmail()
              → Attaches PDF, sends via Nodemailer (Gmail SMTP)
```

**Response shape:**
```json
{
  "success": true,
  "emailsSent": 1,
  "emailErrors": []
}
```

---

## Web Print Page (Student View)

**Route:** `/student/tests/:id/certificate`
**File:** `NIIT_SOFT_FRONTEND/src/pages/student/tests/TestCertificatePrintPage.tsx`
**Access:** Protected — STUDENT role only

### TODO: Wire Real Data

The page currently uses placeholder constants. Replace each with live data:

```ts
// 1. Call getTestResult(id) to get submission + test
const { submission, test } = await getTestResult(id);

// 2. Student name from localStorage
const user = JSON.parse(localStorage.getItem('user') || '{}');
const studentName = 'MR. ' + (user.fullName || '').toUpperCase();

// 3. Dates
const issuedAt = new Date(submission.submittedAt);
const expiryAt = new Date(issuedAt);
expiryAt.setFullYear(expiryAt.getFullYear() + 3);

// 4. Cert number — same algorithm as backend
const m = String(submission.submissionId).match(/(\d+)$/);
const seq = m ? String(parseInt(m[1], 10)).padStart(3, '0') : '001';
const certNo = `NIIT/CERT/NIIT/${issuedAt.getFullYear()}/${seq}`;

// 5. NDT Method
const ndtMethod = test.questionPaper?.subject || 'Magnetic Particle Testing';
```

### TODO: Add "View Certificate" Button on Result Page

In `StudentTestResultPage.tsx`, show button only when `isPassed === true`:

```tsx
{isPassed && (
  <button onClick={() => navigate(`/student/tests/${id}/certificate`)}>
    View Certificate
  </button>
)}
```

---

## Pending Tasks

| # | Task | Priority | File |
|---|---|---|---|
| 1 | ~~Fix PDFKit NaN error in PDF generation~~ | ~~High~~ | `src/utils/generateCertificatePDF.js` |
| 2 | ~~Fix `isResultReleased` atomic check for documents missing the field~~ | ~~High~~ | `src/services/assignedTestService.js` |
| 3 | Wire real data into `TestCertificatePrintPage.tsx` | Medium | Frontend |
| 4 | Add `subject` to `getTestResult` populate | Medium | Backend service |
| 5 | Add "View Certificate" button on `StudentTestResultPage.tsx` | Medium | Frontend |
| 6 | Add gender-based prefix (MR./MS.) for student name | Low | Both |
| 7 | Pull `NDT Level` from admission/course record instead of hardcoded `'Level II'` | Low | Both |
| 8 | `NDT Technique` and `Limitations` columns — define data source | Low | Both |

---

## Key Files

| File | Purpose |
|---|---|
| `src/utils/generateCertificatePDF.js` | PDFKit-based A4 certificate generator |
| `src/services/assignedTestService.js` | `releaseResultService` — release + email flow |
| `src/services/emailService.js` | `sendTestCertificateEmail` — attaches PDF and sends mail |
| `NIIT_SOFT_FRONTEND/.../TestCertificatePrintPage.tsx` | Web print version for students |
| `NIIT_SOFT_FRONTEND/.../StudentTestResultPage.tsx` | Result page (add View Certificate button here) |
