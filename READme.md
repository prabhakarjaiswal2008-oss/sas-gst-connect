# SAS GST Connect — GST Professionals & Clients Portal

**SAS GST Connect** ek unified web portal hai jo **GST Professionals (CA / GST Practitioners)** aur **Businesses / GST Clients** ko ek hi platform par connect karta hai. Isme OTP-based login, client management, compliance task tracking, aur secure GST document vault jaise features shamil hain.

## 📁 Project Folder Structure

Website ko sahi tarike se chalane ke liye sabhi files ko ek hi folder ke andar rakhein:

```text
SAS-GST-Connect/
│
├── index.html      # Main HTML structure aur UI layout
├── style.css       # Custom styling, scrollbar, aur animations
├── script.js       # Application logic, localStorage database, aur OTP flow
└── README.md       # Project documentation aur setup guide
```

## ✨ Key Features

### 1. Authentication & Security
- **Register-First Policy:** Naye users ko pehle apne role (GST Professional ya GST Client) ke hisaab se registration karna hota hai.
- **Email OTP Login:** Registered users ko 6-digit simulated OTP ke zariye secure login milta hai.
- **Sample Demo Accounts:** Testing ke liye login modal me pre-loaded sample accounts diye gaye hain.

### 2. GST Professional Dashboard
- **Incoming Client Requests:** Clients dwara bheji gayi GST work requests ko accept ya decline karein.
- **Direct Client Onboarding:** Apne offline clients ko manually add karein aur unke liye dedicated GST folder banayein.
- **Per-Client Document Folders:** Har client ke folder me GSTR-1, GSTR-3B, ya Registration Certificates upload karein jo seedha client ke dashboard par sync ho jaate hain.
- **Pending Compliance Tasks:** Har client ke GST filings aur due dates ko track aur mark-as-done karein.

### 3. GST Client Dashboard
- **Personal GST Document Vault:** Apne khud ke GST documents (invoices, challans, certificates) upload karein aur apne CA/Professional dwara upload kiye gaye filings ko view/download karein.
- **Find GST Professionals:** City aur expertise (GST Registration, Return Filing, Audit & Notice) ke hisaab se experts search karein.
- **Send Work Requests:** Kisi bhi verified professional ko seedha work request bhejein aur uska status track karein.

## 🛠️ Technologies Used
- **HTML5** — Semantic structure aur responsive modals
- **Tailwind CSS (CDN)** — Modern, responsive UI styling
- **CSS3 (`style.css`)** — Custom scrollbars aur smooth fade-in transitions
- **Vanilla JavaScript (`script.js`)** — State management, `localStorage` persistence, FileReader API (PDF/Image preview & download)
- **Font Awesome & Google Fonts (Inter)** — Clean typography aur icons

## 🚀 How to Run Locally
1. Ek naya folder banayein (e.g., `SAS-GST-Connect`).
2. `index.html`, `style.css`, aur `script.js` files ko us folder me save karein.
3. `index.html` file par double-click karein ya kisi bhi modern web browser (Chrome, Edge, Firefox) me open karein.
4. Kisi backend server ya installation ki zaroorat nahi hai—saara data browser ke `localStorage` me save hota hai.

## 🧪 Demo Accounts (For Quick Testing)
Login modal me **Member Login (OTP)** tab par jaakar in demo emails ka istemal kar sakte hain:
- **GST Professional:** `rahul.ca@example.com` ya `priya.tax@example.com`
- **GST Client:** `amit.verma@example.com` ya `neha.enterprise@example.com`

## ⚠️ Disclaimer
Yeh ek independent service aur demo platform hai. Iska Government of India, GSTN, ya kisi tax authority se koi official sambandh nahi hai.