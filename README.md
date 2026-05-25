# DocuMind AI - Multimodal Document Analyzer

DocuMind AI is a modern, lightweight, full-stack web application designed to analyze various document formats (PDFs, images, or plain text) and generate professional-grade summaries, highlights, in-depth AI reviews, and text extractions using the Google Gemini API.

Built with a fast, modern **FastAPI (Python)** backend, an interactive and gorgeous glassmorphic **React + Vite (JavaScript)** frontend styled with **Tailwind CSS**, and backed by **MongoDB Atlas** for history persistence, this project is fully configured for seamless local development and production cloud deployment on **Vercel**.

---

## 🚀 Features

- 📁 **Multimodal File Support**: Upload PDFs, TXT/MD files, and Images (PNG, JPEG, WebP).
- 📤 **Premium Drag-and-Drop Dropzone**: Sleek visual feedback states, format checks, and 10MB file-size limits.
- 🖼️ **Dynamic Document Previews**: Interactive inline previews for images and formatted cards for files.
- ⚡ **Gemini-Powered Intelligence**:
  - **Auto OCR**: High-fidelity text extraction directly from image characters and visuals using Gemini's native multimodal capabilities.
  - **Smart Summaries**: Concise summaries generated in simple, beginner-friendly language.
  - **Key Takeaways**: Bulleted highlight cards of action items or vital takeaways.
  - **Deep-Dive Reports**: Rich, styled markdown analysis covering themes, findings, and implications.
- 📋 **Interactive Copy & Download**: Single-click "Copy Report" to clipboard with toast notifications, or "Download" raw `.txt` file reports.
- 📜 **Historical Logs Dashboard**: Search, filter, inspect past documents, and delete previous analysis records directly from the database.

---

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Lucide React (Icons)
- **Backend**: Python FastAPI, Uvicorn, PyPDF (PDF Parsing), Pillow (Image Processing)
- **AI Integration**: Google Gemini API (`google-generativeai` SDK, `gemini-1.5-flash` model)
- **Database**: MongoDB Atlas (Cloud Database) using the lightweight `pymongo` driver
- **Deployment**: Configured for Vercel Serverless (Backend) and Vercel Static Hosting (Frontend)

---

## 📁 Directory Structure

```
/ (workspace root)
├── README.md                 # Main setup & deployment guide
├── backend/                  # FastAPI Application
│   ├── main.py               # REST Endpoints (POST /analyze, GET /history, DELETE /history/{id})
│   ├── db.py                 # MongoDB Atlas pymongo connection & ping verify
│   ├── gemini.py             # Structured JSON Gemini model prompts & OCR
│   ├── requirements.txt      # Python backend packages
│   ├── vercel.json           # Vercel Serverless deployment routes
│   └── .env.example          # Sample environment variables
└── frontend/                 # Vite + React Client
    ├── src/
    │   ├── App.jsx           # State coordinator & API fetch triggers
    │   ├── index.css         # Tailwind inputs, Google Font imports, custom scrollbar
    │   ├── main.jsx          # React app entry mounter
    │   └── components/       # Visual interface modules
    │       ├── FileUpload.jsx  # Drag-and-drop dropzone with validation
    │       ├── Preview.jsx     # Upload detail previews and control triggers
    │       ├── AnalysisResult.jsx # Beautiful tabbed results viewer & Markdown compiler
    │       ├── History.jsx     # History list, real-time search, and removal hooks
    │       └── Loader.jsx      # Shifting status wait spinner
    ├── index.html            # Web entry point & SEO meta configurations
    ├── package.json          # React packages & scripts
    ├── tailwind.config.js    # Tailwind layout parameters
    ├── postcss.config.js     # PostCSS configurations
    ├── vercel.json           # Frontend static route rewriter
    └── .env.example          # Client-side endpoints template
```

---

## 💻 Local Development Setup

### Prerequisites
- [Python 3.9+](https://www.python.org/downloads/) installed.
- [Node.js 18+](https://nodejs.org/) installed.
- A **MongoDB Atlas** cluster (Free Shared M0 cluster is perfect).
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/).

---

### Step 1: Backend Setup
1. Open your terminal and navigate to the `backend/` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install the required libraries:
   ```bash
   pip install -r requirements.txt
   ```
4. Create your local configuration file by copying the template:
   ```bash
   cp .env.example .env
   ```
5. Open the `.env` file and insert your API keys:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/document_analyzer?retryWrites=true&w=majority
   ```
6. Start the local server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   The backend API will start running on **`http://localhost:8000`**. You can inspect the interactive REST API documentation at `http://localhost:8000/docs`.

---

### Step 2: Frontend Setup
1. Open a new terminal and navigate to the `frontend/` folder:
   ```bash
   cd frontend
   ```
2. Install the node packages:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Create your client environment file:
   ```bash
   cp .env.example .env
   ```
4. Verify that `VITE_API_URL` matches your local backend address:
   ```env
   VITE_API_URL=http://localhost:8000
   ```
5. Launch the React development server:
   ```bash
   npm run dev
   ```
   Open **`http://localhost:5173`** in your browser to view the application!

---

## ☁️ MongoDB Atlas Setup Guide

To get a free MongoDB cloud database:
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and register a free account.
2. Create a new project and build a database choosing **M0 (Free Shared)**.
3. In **Database Access**, create a user account with a secure password (make note of the password).
4. In **Network Access**, click **Add IP Address** and choose **Allow Access From Anywhere (0.0.0.0/0)** (essential for Vercel serverless functions).
5. In your Cluster dashboard, click **Connect** -> **Drivers** -> Copy the **Connection String** (SRV URI).
6. Replace `<password>` in the connection string with your database user password and specify a database name (e.g. `document_analyzer` or `analyses`) before the query options.

---

## 🚀 Step-by-Step Vercel Deployment

Deploying both parts on Vercel is extremely easy because Vercel supports multi-project setups. You will create two separate projects (one for the backend API, and one for the React frontend).

### Part A: Deploy the Python Backend
1. Make sure your changes are pushed to GitHub.
2. Go to your [Vercel Dashboard](https://vercel.com/dashboard) and click **Add New** -> **Project**.
3. Select your repository containing the document analyzer.
4. In the configuration window:
   - **Project Name**: e.g., `documind-api`
   - **Framework Preset**: Select **Other**.
   - **Root Directory**: Click Edit and select the **`backend`** folder.
5. Expand **Environment Variables** and add:
   - `GEMINI_API_KEY` : *(Your Google Gemini API Key)*
   - `MONGODB_URI` : *(Your MongoDB Atlas SRV connection string)*
6. Click **Deploy**. Once finished, Vercel will provide a deployment URL (e.g., `https://documind-api.vercel.app`). **Copy this URL**.

---

### Part B: Deploy the React Frontend
1. Return to your [Vercel Dashboard](https://vercel.com/dashboard) and click **Add New** -> **Project**.
2. Select the same repository.
3. In the configuration window:
   - **Project Name**: e.g., `documind-app`
   - **Framework Preset**: Select **Vite**.
   - **Root Directory**: Click Edit and select the **`frontend`** folder.
4. Expand **Environment Variables** and add:
   - `VITE_API_URL` : *(The backend Vercel URL you copied in Part A, e.g., `https://documind-api.vercel.app`)*
5. Click **Deploy**. Once done, Vercel will give you your final application link!
6. Open your new deployment link, drag and drop documents, and enjoy analyzing them with AI!

---

## 🔒 Environment Variable Summary Checklist

### Backend Environment Variables (`backend/.env` or Vercel config)
- `GEMINI_API_KEY`: Google AI Studio token for multimodal calculations.
- `MONGODB_URI`: MongoDB Atlas cluster URL (with credentials) for storing records.

### Frontend Environment Variables (`frontend/.env` or Vercel config)
- `VITE_API_URL`: The absolute HTTP link pointing to your hosted or local backend FastAPI root.
"# Multimodal-document-analyzer" 
