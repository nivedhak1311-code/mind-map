# Mind Map 🧠 – Your Personal Therapy Tracker

A mental wellness web application designed to help you reflect on your daily emotions through sentiment-assisted journaling, mood tracking, and self-care goal checklists.

## 🌟 Features
- **Mind Map Journaling**: Write daily reflections with real-time word counts, automatic keyword-based sentiment scoring, trigger detection, and personalized coping suggestions.
- **Mood Logger & History**: Log how you feel throughout the day alongside emotional triggers and personal notes.
- **Interactive Wellness Dashboard**: Track your journaling streak, complete daily self-care checklists, view recent activity, and receive mood-adaptive daily quotes.
- **Profile & Persistence**: Customize your profile and keep all entries saved across sessions.
- **Beautiful User Interface**: A modern web dashboard styled with CSS gradients, glassmorphism cards, dynamic loading animations, and responsive mobile controls.

## 🚀 How to Run Locally

1. **Clone or Download the Project**:
   ```bash
   git clone <your-repository-url>
   cd mind-map-showcase
   ```
   *(If you downloaded the ZIP/folder directly, open the folder in File Explorer, right-click an empty space inside it, and select **Open in Terminal**.)*

2. **Start the Local Server using Python**:
   Run this command inside your project folder:
   ```bash
   python -m http.server 8000
   ```
   *(If `python` is not recognized on Windows, run `py -m http.server 8000` instead.)*

3. **Open the App in Your Browser**:
   Navigate to:
   ```text
   http://localhost:8000
   ```
   *(Keep the terminal open while using the app; press `Ctrl + C` in the terminal to stop the server.)*

## 📂 Project Structure
- `index.html` – Application UI layout, views, and authentication screens.
- `styles.css` – Custom modern premium styles, animations, and responsive layout rules.
- `app.js` – Application logic, sentiment keyword analysis, and state management.