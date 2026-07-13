# 🌸 GoDiva — Menstrual Wellness Companion

GoDiva is a menstrual health and wellness companion app designed to empower users with personalized cycle analytics, daily symptom tracking, custom health profile modes (including support for irregular cycles and PCOS), and practical resources like a local restroom locator map.

---

## 🚀 Quick Start (Windows)

The repository comes with pre-configured batch scripts to easily boot both components simultaneously:

1. Double-click the **`run_all.bat`** file in the root folder.
2. This will launch two separate command prompts:
   - **GoDiva Backend** (FastAPI starting on `http://localhost:8000`)
   - **GoDiva Frontend** (Expo Metro Bundler starting on `http://localhost:8081`)

---

## 🛠️ Technology Stack

### Frontend (React Native & Expo)
* **Framework:** React Native with Expo (SDK 54)
* **Routing:** Expo Router (file-based navigation)
* **Styling:** Vanilla CSS design system with glassmorphism aesthetics
* **Icons:** Lucide React Native

### Backend (FastAPI & Python)
* **Web Framework:** FastAPI
* **Database:** SQLite
* **ORM:** SQLAlchemy
* **Authentication:** JWT Bearer tokens with securely hashed passwords

---

## 📂 Project Structure

```text
GoDiva/
├── backend/                  # Python FastAPI API Server
│   ├── routers/              # Modular endpoint routers (auth, dashboard, insights, etc.)
│   ├── main.py               # Uvicorn bootstrapper & application configuration
│   ├── database.py           # SQLite connection & SQLAlchemy Session
│   ├── models.py             # Database schemas
│   ├── requirements.txt      # Python dependencies list
│   └── godiva.db             # Local SQLite database (ignored by git)
│
├── frontend/                 # React Native Mobile App
│   ├── src/
│   │   ├── app/              # Navigation entry-points (_layout, index)
│   │   ├── components/       # UI components (Calendar, Locator, Dashboard, Auth)
│   │   ├── constants/        # Global theme configuration
│   │   └── api.ts            # Axios/Fetch network bridge configuration
│   ├── package.json          # Node dependencies
│   └── app.json              # Expo application manifest
│
├── run_all.bat               # Starts both frontend and backend
├── run_backend.bat           # Setup virtualenv and starts backend
└── run_frontend.bat          # Installs dependencies and starts Expo Metro
```

---

## 💻 Manual Setup & Execution

### 1. Backend Server Setup
From the `backend` folder:
```bash
# Create a virtual environment
python -m venv venv

# Activate the virtual environment (Windows)
venv\Scripts\activate

# Install requirements
pip install -r requirements.txt

# Run the API server
python main.py
```
*The interactive API documentation is available locally at `http://localhost:8000/docs`.*

### 2. Frontend App Setup
From the `frontend` folder:
```bash
# Install dependencies
npm install --legacy-peer-deps

# Start the Expo Dev Server (LAN mode)
npx expo start
```

---

## 📱 Testing on a Physical Device (Expo Go)

1. Download **Expo Go** (version `54.x`) from the Google Play Store or iOS App Store on your physical phone.
2. Ensure both your **laptop** and **phone** are connected to the **same Wi-Fi network**.
3. In the frontend config file [frontend/src/api.ts](file:///c:/Users/admin/OneDrive/Desktop/GoDiva/frontend/src/api.ts), the backend `BASE_URL` is set to your laptop's local network IP (e.g., `http://192.168.29.121:8000`).
4. Scan the QR code in your terminal to load the application bundle on your phone!
