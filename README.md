# 🤝 VMate - Find Your Perfect Campus Roommate

Welcome to the showcase repository for **VMate**, a full-stack web application designed to help college students (specifically targeting the incoming and current batches at VIT Bhopal) find highly compatible roommates based on lifestyle preferences.

> **Note:** The actual source code for this project is kept private for security and privacy reasons. This repository serves as a showcase of the project's architecture, features, and UI.

## 🎥 Project Demo
Check out the video walk-through of the application:

[▶️ Click here to watch the Demo Video](./vmate_demo.mp4)

## 🌟 The Problem it Solves
With the new hostel counseling system allowing "Group Formation", students (especially freshers) face the challenge of finding compatible roommates before booking. VMate bridges this gap by using a smart matching algorithm based on daily habits, study routines, and personal preferences, ensuring students don't have to rely on blind luck.

## ✨ Key Features
* **Smart Matching Algorithm:** Calculates compatibility percentages based on weighted lifestyle inputs (AC/Non-AC, Sleep schedule, Cleanliness, etc.).
* **Compatibility Breakdown:** Visually displays exactly where two users align and where they might clash.
* **Secure Connections:** Users can send and receive roommate requests safely.
* **Privacy-First Design:** Phone numbers are strictly optional and only revealed upon mutual request acceptance.
* **Responsive UI:** Clean, glassmorphism-inspired interface optimized for both desktop and mobile.

## 🛠️ Tech Stack
* **Frontend:** React.js (Vite), HTML5, CSS3
* **Backend:** FastAPI (Python)
* **Database:** PostgreSQL (Hosted on Neon)
* **Caching & Sessions:** Redis
* **Authentication:** JWT, Secure Automated Email Verification
* **Deployment:** 
  * Frontend: Vercel
  * Backend: WSO2 Choreo

## 📸 Screenshots

### 1. Login & Dashboard View
<p align="center">
  <img src="./Login.png" alt="Login Screen" width="48%" />
  <img src="./Dashboard.png" alt="User Dashboard" width="48%" />
</p>

### 2. Roommate Matches & Compatibility
<p align="center">
  <img src="./Matches.png" alt="Matches List" width="100%" />
</p>

<p align="center">
  <img src="./CompatibilityBreakdown1.png" alt="Compatibility Breakdown Part 1" width="48%" />
  <img src="./CompatibilityBreakdown2.png" alt="Compatibility Breakdown Part 2" width="48%" />
</p>

## ⚠️ Disclaimer
This is a personal, independent project developed by Bhagyashree Sethiya. It is created to solve a real-world campus problem and is **not** an official website or application of VIT Bhopal University.