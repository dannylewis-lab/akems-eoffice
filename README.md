# AKEM'S INVESTMENT — E-Office Web Application

A full-stack web application for AKEM'S INVESTMENT Clearing & Forwarding Company, built with **Next.js 14** and **Firebase**.

---

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (App Router), Tailwind CSS
- **Backend/Auth**: Firebase Authentication
- **Database**: Firebase Firestore
- **Storage**: Firebase Storage
- **UI Libraries**: Lucide React, React Hot Toast, date-fns

---

## 📁 Project Structure

```
akems-eoffice/
├── src/
│   ├── app/
│   │   ├── page.js                    ← Public Home
│   │   ├── about/page.js             ← About Us
│   │   ├── services/page.js          ← Services
│   │   ├── track/page.js             ← Shipment Tracking
│   │   ├── contact/page.js           ← Contact
│   │   └── office/
│   │       ├── login/page.js         ← Staff Login
│   │       ├── layout.js             ← Office layout w/ sidebar
│   │       ├── dashboard/page.js     ← Dashboard
│   │       ├── bls/
│   │       │   ├── page.js           ← BL List
│   │       │   ├── new/page.js       ← Create BL
│   │       │   └── [id]/page.js      ← BL Detail (all modules)
│   │       ├── admin/page.js         ← User management (admin only)
│   │       └── settings/page.js      ← Profile & password
│   ├── components/
│   │   ├── public/
│   │   │   ├── PublicNav.js
│   │   │   └── PublicFooter.js
│   │   └── office/
│   │       ├── DocumentUploader.js   ← File upload component
│   │       ├── TRAModule.js          ← TRA documents module
│   │       ├── TBSModule.js          ← TBS/Chemical module
│   │       ├── ShippingModule.js     ← Shipping Line module
│   │       ├── ICDModule.js          ← ICD module
│   │       └── NotesSection.js       ← Notes & activity log
│   ├── context/
│   │   └── AuthContext.js            ← Firebase auth context
│   └── lib/
│       └── firebase.js               ← Firebase configuration ← EDIT THIS
├── firestore.rules                   ← Firestore security rules
├── storage.rules                     ← Storage security rules
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## ⚙️ Setup Instructions

### Step 1: Create Firebase Project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **"Add project"** → name it (e.g. `akems-eoffice`)
3. Enable **Google Analytics** (optional)

### Step 2: Enable Firebase Services

In the Firebase Console:

- **Authentication** → Sign-in method → Enable **Email/Password**
- **Firestore Database** → Create database → Start in **production mode**
- **Storage** → Get started → Start in **production mode**

### Step 3: Get Your Firebase Config

1. In Firebase Console → **Project Settings** (⚙️ icon)
2. Scroll to **"Your apps"** → Click **"</>"** (Web) → Register app
3. Copy the `firebaseConfig` object

### Step 4: Add Your Firebase Config

Open `src/lib/firebase.js` and replace the placeholder values:

```js
const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
};
```

### Step 5: Apply Security Rules

**Firestore Rules** — In Firebase Console → Firestore → Rules tab, paste content from `firestore.rules`:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    match /bls/{blId} {
      allow read: if request.auth != null || resource.data.tracking_code != null;
      allow write: if request.auth != null;
    }
    match /documents/{docId} {
      allow read, write: if request.auth != null;
    }
    match /notes/{noteId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

**Storage Rules** — In Firebase Console → Storage → Rules tab, paste from `storage.rules`:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /bl-documents/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Step 6: Create First Admin Account

You need to manually create the first admin user:

1. In Firebase Console → **Authentication** → Users → **Add user**
2. Enter email & password for the admin account
3. Copy the **UID** shown
4. In Firebase Console → **Firestore** → Create a document in the `users` collection:
   - Collection: `users`
   - Fields:
     ```
     uid: "PASTE_UID_HERE"
     name: "Admin Name"
     email: "admin@akemsinvestment.co.tz"
     role: "admin"
     created_at: (timestamp — use current time)
     ```

### Step 7: Install Dependencies & Run

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Step 8: Deploy (Optional)

```bash
# Build for production
npm run build

# Deploy to Vercel (recommended)
npx vercel

# Or deploy to Firebase Hosting
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

---

## 📌 Key Features

### Public Website
- **Home** — Company intro, services overview, CTAs
- **About** — Company profile, certifications
- **Services** — Customs Clearing, Freight Forwarding, Transportation, Warehousing
- **Track Shipment** — Real-time tracking by BL/tracking code (no login required)
- **Contact** — Phone, email, location map, WhatsApp button

### Internal E-Office
- **Dashboard** — Stats overview, recent BLs
- **BL Management** — Create, view, edit, delete Bill of Lading records
- **TRA Module** — 6-document checklist (Invoice, TPA Payment, Assessment, Release, BL Copy, TRA Payment)
- **TBS/Chemical Module** — Toggleable module for chemical/controlled goods
- **Shipping Line Module** — Shipping fee, container deposit (with/without receipt), TIP number
- **ICD Module** — Status tracking + multiple document uploads
- **Notes System** — Real-time internal communication and audit trail
- **Admin Panel** — Create/delete staff accounts, manage roles
- **Settings** — Update profile name, change password

---

## 🗂 Firestore Collections

| Collection | Purpose |
|-----------|---------|
| `users` | Staff accounts with name, email, role |
| `bls` | Bill of Lading records with all modules |
| `documents` | Uploaded file records linked to BLs |
| `notes` | Internal notes/activity log per BL |

---

## 📞 Support

For technical issues, contact your developer or refer to the Firebase documentation at [https://firebase.google.com/docs](https://firebase.google.com/docs).
