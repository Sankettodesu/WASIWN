# 🎌 AnimeVerse — Personalized Anime Recommendation & Merchandise Platform

A full-stack web application that delivers **personalized anime recommendations** and connects user preferences with **relevant merchandise**, creating an engaging anime discovery ecosystem.

---

## 🚀 Project Overview

AnimeVerse is designed to enhance how users discover and interact with anime by:

* Understanding user preferences through onboarding and behavior
* Tracking anime watch history and ratings
* Providing personalized recommendations using logic-based algorithms
* Suggesting merchandise based on user interests (anime + characters)

---

## 🎯 Core Concept

> **Watch → Rate → Learn → Recommend → Engage → Explore Merch**

The platform continuously adapts to user behavior to improve recommendations and create a more engaging experience.

---

## ✨ Features

### 👤 User Authentication & Profile

* Secure registration and login (JWT-based)
* User profile with:

  * Level (Beginner / Intermediate / Pro)
  * Onboarding status

---

### 🧠 Onboarding System

* Survey-based personalization:

  * Preferred genres
  * Mood
  * Experience level

* Automatically categorizes users into:

  * Beginner
  * Intermediate
  * Pro

---

### 🎥 Anime System

* Anime listing page
* Detailed anime pages:

  * Description
  * Characters
  * Ratings & reviews

---

### ⭐ User Interaction

* Rate anime (1–10 scale)
* Add to watchlist
* Mark anime as watched
* Favorite characters

---

### 🔍 Recommendation Engine (Logic-Based)

Instead of complex AI, the system uses a **rule-based recommendation approach**:

* Genre matching
* User rating patterns
* Character preferences

Example:

* If a user highly rates *Naruto* and prefers Action
  → Recommend similar Action anime

> Designed to be extendable into AI-based models in the future.

---

### 🛒 Merchandise System (Concept + Basic Integration)

* Products linked to:

  * Anime
  * Characters

* Enables:

  * Display of relevant merchandise
  * Future scope for cart and checkout system

---

## 🧩 Tech Stack

* **Frontend:** React + Tailwind CSS
* **Backend:** Node.js + Express
* **Database:** SQLite
* **Authentication:** JWT

---

## 🏗️ Architecture

* Monolithic full-stack structure
* REST API-based backend
* SQLite for lightweight local storage
* Tailwind-based modern UI

---

## 🖥️ Deployment

* Runs on a **local Ubuntu VM (VMware)**
* Hosted on **localhost**
* Designed for demonstration and learning purposes

---

## ⚙️ Setup Instructions

```bash id="setup01"
# Clone repository
git clone <your-repo-link>

cd animeverse

# Backend setup
cd backend
npm install
npm run dev

# Frontend setup
cd ../frontend
npm install
npm start
```

---

## 📸 Screenshots

> Add screenshots from your VM:

* Homepage
* Login/Register
* Onboarding Survey
* Anime Listing
* Recommendation Section

---

## 🧠 Recommendation Logic (Simplified)

The system uses a weighted logic approach:

* Genre similarity
* User ratings
* Viewing behavior

Basic flow:

1. User selects preferences
2. User rates anime
3. System identifies patterns
4. Recommends similar anime

---

## 📌 Limitations

* Recommendation system is rule-based (not AI/ML yet)
* Payment system is not fully implemented
* Limited dataset (seed data)

---

## 🔮 Future Enhancements

* AI/ML-based recommendation engine
* Real payment gateway integration
* Advanced filtering & search
* Social features (reviews, sharing)
* Improved UI animations

---

## 🎓 Purpose

This project was developed as a **final year project (rebuild version)** to:

* Improve full-stack development skills
* Understand recommendation system design
* Build a practical, working application
* Focus on clean execution over complexity

---

## 💡 Key Learnings

* Full-stack architecture (React + Node.js)
* REST API development
* Database schema design
* User behavior-based recommendation logic
* UI/UX design using Tailwind CSS

---

## 📬 Author

**Your Name**

* GitHub: <your-github-link>
* LinkedIn: <your-linkedin-link>

---

## ⭐ Final Note

This project focuses on **practical implementation and system design thinking**, demonstrating how user behavior can drive personalized experiences and business opportunities in modern web applications.

<img width="1704" height="971" alt="Screenshot 2026-04-15 192900" src="https://github.com/user-attachments/assets/02d18566-60c2-40de-aea0-1eaebb81a4d6" />


