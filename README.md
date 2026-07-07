# 📄 LLM PDF Extractor — MERN Stack (Cohere AI)

A full-stack MERN application to upload PDFs and interact with them using the **Cohere free API**.

---

## 🧱 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, React Router v6, Axios  |
| Backend    | Node.js, Express.js               |
| Database   | MongoDB + Mongoose                |
| LLM Engine | Cohere API (free tier)            |
| PDF Parse  | pdf-parse                         |
| File Upload| Multer                            |

---

## ✨ Features

- 📤 Drag-and-drop PDF upload (up to 10MB)
- 🤖 Auto AI summary + keyword extraction via Cohere
- 💬 Chat-style Q&A with your PDF
- 🗂️ Structured data extraction (dates, names, emails, phone numbers, amounts, addresses)
- 📋 Raw text viewer with copy support
- 🟢 Real-time Cohere connection status in navbar
- 🗃️ Full document management (view, delete, history)

---

## 🔑 Get Your Free Cohere API Key (No Credit Card)

1. Go to https://dashboard.cohere.com
2. Sign up for a free account
3. Go to API Keys → click "New Trial Key"
4. Copy the key — free tier = 1,000 calls/month

---

## 🚀 Step-by-Step Installation

### Step 1 — Install Node.js v18+
https://nodejs.org

### Step 2 — Install & Start MongoDB

macOS:
  brew tap mongodb/brew && brew install mongodb-community
  brew services start mongodb-community

Ubuntu/Linux:
  sudo apt install -y mongodb
  sudo systemctl start mongodb

Windows:
  Download from https://www.mongodb.com/try/download/community
  net start MongoDB

### Step 3 — Extract the project ZIP and enter it
  cd llm-pdf-extractor

### Step 4 — Configure the Backend
  cd backend
  cp .env.example .env

Edit .env and paste your key:
  PORT=5000
  MONGO_URI=mongodb://localhost:27017/llm_pdf_extractor
  COHERE_API_KEY=your_cohere_api_key_here
  COHERE_MODEL=command-r

Install dependencies:
  npm install

### Step 5 — Install Frontend (new terminal)
  cd frontend
  npm install

### Step 6 — Run the App

Terminal 1 (backend):
  cd backend
  npm run dev
  -- should print: MongoDB connected + Server on :5000

Terminal 2 (frontend):
  cd frontend
  npm start
  -- opens http://localhost:3000

---

## 🖥️ Usage

1. Open http://localhost:3000
2. Navbar shows Cohere connected (green dot)
3. Upload a PDF → AI auto-generates summary + keywords
4. Click a document:
   - Q&A Chat: ask anything
   - Data Extract: dates, names, emails, etc.
   - Raw Text: view full extracted text

---

## 🔌 API Endpoints

| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| GET    | /api/health               | Health check             |
| GET    | /api/pdf/status/cohere    | Cohere status            |
| POST   | /api/pdf/upload           | Upload PDF               |
| GET    | /api/pdf                  | List all documents       |
| GET    | /api/pdf/:id              | Get single document      |
| DELETE | /api/pdf/:id              | Delete document          |
| POST   | /api/query/:id/ask        | Ask a question           |
| GET    | /api/query/:id/history    | Q&A history              |
| POST   | /api/query/:id/extract    | Extract structured data  |

---

## 🛠️ Troubleshooting

- Cohere "disconnected": Check COHERE_API_KEY in backend/.env
- MongoDB error: Make sure mongod service is running
- Empty PDF text: PDF is image-based — use a text PDF
- 429 error: Hit free tier limit (1,000/month), wait for reset

---

## 📝 License
MIT
