# FutureMe | Talk to Your Future Self

FutureMe is a premium, AI-powered personal reflection web application. Users input details about their current life, goals, struggles, and future ambitions. The application leverages Google's Gemini API to generate a powerful, emotionally intelligent response from their successful future self, complete with a future identity, concrete next actions, habits, warnings, daily mantras, and an immersive follow-up chat console.

---

## Technical Architecture

- **Frontend**: Single-page interactive design built on pure HTML5, CSS3 (featuring glassmorphism, responsive grids, dark theme, and micro-animations), and modern JavaScript.
- **Backend**: Node.js and Express server delivering APIs and hosting static frontend assets.
- **AI Engine**: Google Gemini API powered by the fast and highly responsive `gemini-1.5-flash` model.

---

## Installation & Setup

Follow these steps to run the application locally for your live demonstration:

### 1. Extract and Navigate
Navigate into the backend project directory:
```bash
cd backend
```

### 2. Install Dependencies
Install all required Node.js modules (Express, CORS, Dotenv, and Google Generative AI SDK):
```bash
npm install
```

### 3. Add Your Gemini API Key
Create a `.env` file in the `backend/` directory by copying the example template:
```bash
copy .env.example .env
```
Open the `.env` file and insert your API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key
PORT=5000
```
> **Note**: You can generate a free API key instantly in the [Google AI Studio console](https://aistudio.google.com/).

### 4. Run the Server
Start the development server:
```bash
npm start
```
Or if you prefer hot reloading (assuming nodemon is installed globally):
```bash
npm run dev
```

---

## How to Access & Use

1. Ensure the backend server is running on port `5000`.
2. Open your web browser and navigate to:
   **[http://localhost:5000](http://localhost:5000)**
   *(The Express backend automatically hosts and serves the entire frontend codebase from this URL, preventing CORS or file access limitations).*
3. Fill in the reflection setup form (Name, Age, Goal, Struggle, One-Year Vision, and Personality Tone).
4. Click **Generate My FutureMe** and experience the premium loading transitions.
5. Read your personalized letter, complete the checkbox task list, view the habit/warning cards, and repeat your daily mantra.
6. Click **Speak with FutureMe** to engage in real-time, context-aware dialogues.

---

## API Documentation

### 1. Generate FutureMe
- **Endpoint**: `POST /api/generate-futureme`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "name": "Snehitha",
    "age": "23",
    "goal": "Build a successful AI startup",
    "struggle": "Lack of consistency",
    "oneYearVision": "Running a profitable AI company",
    "tone": "Brutally Honest"
  }
  ```
- **Response Body**:
  ```json
  {
    "success": true,
    "data": {
      "message": "Listen to me, Snehitha...",
      "futureIdentity": "The Scaled Founder",
      "nextMoves": [
        "Block out 4 hours of uninterrupted deep work every morning.",
        "Commit your code daily to public repositories.",
        "Launch a minimum viable product to 10 users this week."
      ],
      "habit": "Write your next day's 3 tasks before sleeping.",
      "warning": "Stop talking about building; start building.",
      "mantra": "Action cures fear, consistency builds empires."
    }
  }
  ```

### 2. Interactive Chat
- **Endpoint**: `POST /api/chat-futureme`
- **Headers**: `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "userProfile": {
      "name": "Snehitha",
      "age": "23",
      "goal": "Build a successful AI startup",
      "struggle": "Lack of consistency",
      "oneYearVision": "Running a profitable AI company",
      "tone": "Brutally Honest"
    },
    "chatHistory": [
      { "role": "user", "message": "Will I actually make it?" },
      { "role": "futureme", "message": "Only if your daily actions stop negotiating with your dreams." }
    ],
    "question": "What should I focus on this week?"
  }
  ```
- **Response Body**:
  ```json
  {
    "success": true,
    "reply": "Focus on shipping the landing page..."
  }
  ```
  ```https://6a22bedaa3c7f350ff73d7db--effulgent-paletas-6412b4.netlify.app/```
