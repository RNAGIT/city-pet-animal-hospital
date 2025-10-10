# 🐾 City Pet Animal Hospital

[![Next.js](https://img.shields.io/badge/Next.js-15.2.4-blue.svg?logo=next.js)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4.17-38bdf8?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react)](https://reactjs.org/)
[![Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?logo=vercel)](https://citypet.vercel.app/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

---

> 🏥 **City Pet Animal Hospital** is a modern pet adoption and veterinary management platform built with **React**, **Next.js**, **Tailwind CSS**, and **Radix UI**. It includes features for pet records, appointments, staff management, adoption requests, sponsorships, and more — all managed from a powerful admin dashboard.

🌐 Live: [https://citypet.vercel.app](https://citypet.vercel.app)  
🎯 Domain: [https://citypet.lk](https://citypet.lk) *(coming soon)*

---

## ✨ Features

- 🐶 **Pet Management**  
- 📋 **Medical Records & History**
- 📅 **Appointment Scheduling**
- 🤝 **Adoption Requests**
- 💝 **Sponsorships & Donations**
  - Multiple selection & bulk delete
  - Ban donors with email notifications
  - PDF export with banned status
- 👩‍⚕️ **Staff & Doctor Management**
- 🔐 **Admin Authentication**
- 📧 **Email Notifications** (Donor ban notifications)
- 🌗 **Light & Dark Modes**
- 📊 **Interactive Dashboard with Charts**
- 🔧 **Fully Responsive Design** (Mobile to 4K)

---

## 📦 Tech Stack

| Tech            | Description                                 |
|-----------------|---------------------------------------------|
| **Next.js**     | React Framework for SSR and SSG             |
| **React**       | UI Library                                  |
| **Tailwind CSS**| Utility-first CSS framework                 |
| **Radix UI**    | Accessible UI Primitives                    |
| **Lucide Icons**| Beautiful customizable icon library         |
| **Zod + React Hook Form** | Form validation and handling     |
| **ShadCN UI**   | Prebuilt component styling with Radix       |
| **Recharts**    | Interactive and animated charts             |
| **NextThemes**  | Theme toggling (dark/light)                 |

---

## ⚙️ Setup & Run

```bash
# 1. Clone the repository
git clone https://github.com/samitha123456789/city-pet
cd city-pet

# 2. Install dependencies
npm install

# 3. Configure environment variables
# Create .env.local file (see Email Configuration below)

# 4. Run development server
npm run dev
```

---

## 🐕 Street Dogs Community (NEW!)

A compassionate community platform where users help street dogs find loving homes!

### 🌟 What is it?

The Street Dogs Community is a classifieds-style board where:
- **Anyone logged in can post** street dogs they've found
- **Anyone logged in can browse** available street dogs
- **Contact information shared** directly between users
- **City Pet facilitates** but is not responsible for adoptions

### 📱 How to Use

#### Post a Street Dog:
1. **Login** to your account
2. Navigate to **Street Dogs** (in navigation menu)
3. Click **"Post a Street Dog"** button
4. Fill in the form:
   - Dog name, breed, age, gender, size, color
   - Location where found
   - Health status (vaccinated, neutered, special needs)
   - Detailed description
   - Upload up to 5 photos
   - Your contact information (phone required)
5. Click **"Post Street Dog Listing"**
6. ✅ Your listing is now live!

#### Adopt a Street Dog:
1. Visit **Street Dogs** → **Browse Street Dogs**
2. Use filters (location, size, gender, search)
3. Click **"View Details"** on any dog
4. Review all information and photos
5. Click **"Reveal Contact Info"** (login required)
6. Contact the poster via **phone or email**
7. Arrange to meet in a **safe public place**
8. Complete the adoption directly with the poster

#### Manage Your Listings:
- **Edit**: Update information, mark as adopted
- **Delete**: Remove listing when no longer needed
- **Track**: See view and contact counts
- **"Your Post"** badge on your own listings

### ⚠️ Important Disclaimer

**City Pet Animal Hospital** provides this platform as a community service but is **NOT responsible** for:
- Accuracy of listings
- Adoption arrangements
- Health conditions
- Any issues that arise

**Users are solely responsible** for verifying information and ensuring safe adoptions.

**Safety Tips:**
- Meet in safe public places
- Bring a friend
- Verify all information
- Ask for health records
- Consider a trial period

### ✨ Features:
- ✅ Full CRUD operations (Create, Read, Update, Delete)
- ✅ Image uploads (up to 5 photos per listing)
- ✅ Search and filters (location, size, gender)
- ✅ Contact information reveal system
- ✅ View and contact counters
- ✅ Professional disclaimers throughout
- ✅ Fully responsive design
- ✅ User authentication required

---

---

## 📧 Email Configuration (Donor Ban Notifications)

### Quick Setup (5 Minutes)

The system sends automatic email notifications when admins ban donors from making donations.

#### Step 1: Create `.env.local` File

Create a `.env.local` file in the project root:

```env
# Email Configuration for Gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password
EMAIL_FROM=City Pet Animal Hospital <your-email@gmail.com>
```

#### Step 2: Get Gmail App Password

1. Go to https://myaccount.google.com/apppasswords
2. Enable 2-Factor Authentication (if not already enabled)
3. Generate an app password for "Mail"
4. Copy the 16-character password
5. Paste it in `.env.local` as `EMAIL_PASSWORD` (remove spaces)
6. Restart the development server

#### Step 3: Test It!

1. Login as admin → Donations page
2. View any donation → Click "Ban Donor"
3. Enter ban reason → Submit
4. ✅ Donor receives professional email notification!

---

## 🚫 Donor Ban System

### Features:
- ✅ **Ban donors** from donations admin page
- ✅ **Ban reason modal** (required field)
- ✅ **Email notifications** to donor's email from donation form
- ✅ **Ban reason display** in banned donors list
- ✅ **Donation prevention** for banned donors
- ✅ **PDF export** shows banned status with red badge
- ✅ **Multiple selection** and bulk delete
- ✅ **Fully responsive** design for all devices

### How to Ban a Donor:

1. **Admin Dashboard** → **Donations**
2. Click **View Details** on any donation
3. Click **Ban Donor** button
4. Enter detailed ban reason in modal
5. Click **Ban Donor & Send Email**
6. ✅ Donor receives email with reason!

### Email Sent to Donor:

The donor receives a professional HTML email with:
- 🏥 City Pet branding
- ⚠️ Ban notification
- 📋 The specific ban reason
- 📅 Date and time of ban
- 📧 Support contact information
- 📞 Appeal instructions

### Banned Donors List:

- Click **"Banned Users"** button (top right, red)
- View all banned donors with ban reasons
- See who banned them and when
- Unban with one click

### PDF Export:

Banned donors show a red **"BANNED"** badge in the PDF report under their email address.

---

## 📱 Mobile Responsive Design

The entire admin dashboard is **fully optimized** for all devices:

- ✅ **Mobile** (320px - 639px) - Touch-optimized, vertical layouts
- ✅ **Tablet** (640px - 1023px) - Hybrid layouts, better spacing
- ✅ **Desktop** (1024px+) - Full features, table views, hover effects

### Key Mobile Features:
- Minimum 44px touch targets (Apple guidelines)
- Sticky headers for easy navigation
- Bottom navigation with safe areas
- Touch-friendly buttons and controls
- Smooth animations and transitions
- No horizontal scrolling
- Responsive typography (12px - 32px)

---

## 🗂️ Project Structure

```
city-pet/
├── app/                      # Next.js app directory
│   ├── admin/               # Admin dashboard pages
│   │   ├── donations/       # Donations management
│   │   ├── users/           # User management
│   │   ├── pets/            # Pet management
│   │   └── ...
│   ├── api/                 # API routes
│   │   ├── donors/          # Donor ban APIs
│   │   │   ├── ban/         # Ban donor endpoint
│   │   │   ├── unban/       # Unban donor endpoint
│   │   │   ├── banned/      # Get banned list
│   │   │   └── check-ban/   # Check ban status
│   │   └── ...
│   └── ...
├── components/              # React components
├── lib/                     # Utilities and services
│   ├── donor-email-service.js  # Email service
│   ├── models/              # Database models
│   └── ...
├── public/                  # Static assets
├── styles/                  # CSS files
└── .env.local              # Environment variables (create this)
```

---

## 🔧 API Endpoints

### Donor Ban System:

- `POST /api/donors/ban` - Ban donor with reason and send email
- `POST /api/donors/unban` - Unban donor
- `GET /api/donors/banned` - Get all banned donors
- `POST /api/donors/check-ban` - Check if email is banned

---

## 🐛 Troubleshooting

### Email Not Sending?

1. Check `.env.local` file exists in project root
2. Verify app password is correct (no spaces)
3. Ensure 2FA is enabled on Gmail account
4. Restart the development server
5. Check server console for error messages

### Email in Spam?

1. Check spam/junk folder
2. Add sender email to contacts
3. Wait a few minutes for email to arrive

---

## 📝 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Samitha Ransara**  
GitHub: [@samitha123456789](https://github.com/samitha123456789)

---

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Vercel for hosting
- Radix UI for accessible components
- Tailwind CSS for utility-first styling

---

**⭐ Star this repo if you find it helpful!**
