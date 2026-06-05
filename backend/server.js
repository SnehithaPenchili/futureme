const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all requests (useful if frontend runs on a separate live server)
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Serve static frontend files from the 'frontend' directory
// Opening http://localhost:5000 will serve the app directly
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
const isApiKeyMissing = !apiKey || apiKey === 'replace_with_your_gemini_api_key' || apiKey.trim() === '';

if (isApiKeyMissing) {
  console.warn('\x1b[33m%s\x1b[0m', 'WARNING: GEMINI_API_KEY is not defined or is placeholder. Please configure it in backend/.env');
}

const genAI = new GoogleGenerativeAI(isApiKeyMissing ? 'DUMMY_API_KEY' : apiKey);

// Helper function to check for API key presence in requests
const checkApiKey = (res) => {
  if (isApiKeyMissing) {
    res.status(500).json({
      success: false,
      error: 'Gemini API Key is missing. Please set GEMINI_API_KEY in your backend/.env file.'
    });
    return false;
  }
  return true;
};

/**
 * Route: POST /api/generate-futureme
 * Description: Generates a structured future self reflection package.
 */
app.post('/api/generate-futureme', async (req, res) => {
  if (!checkApiKey(res)) return;

  try {
    const { name, age, goal, struggle, oneYearVision, tone } = req.body;

    // Validate fields
    if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
      return res.status(400).json({
        success: false,
        error: 'Missing required reflection fields. Please fill in all fields.'
      });
    }

    const prompt = `You are FutureMe, the future successful version of the user. You are not a generic motivational coach. You speak with emotional intelligence, clarity, and deep personal understanding. Your job is to help the user see who they are becoming, what they must change, and what they should do next.

Write as if you are the user’s future self speaking directly to their current self.

Tone selected by user: ${tone}

User details:
Name: ${name}
Age: ${age}
Goal: ${goal}
Current struggle: ${struggle}
One-year vision: ${oneYearVision}

Return only valid JSON in this exact format:
{
  "message": "A powerful 120-180 word message from the future self.",
  "futureIdentity": "A concise description of who the user is becoming.",
  "nextMoves": ["Action 1", "Action 2", "Action 3"],
  "habit": "One small daily habit they should start today.",
  "warning": "One mistake their future self warns them about.",
  "mantra": "A short memorable line they can repeat daily."
}

Make it specific. Avoid generic motivation. Avoid clichés. Make it emotional but practical.`;

    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: 'application/json' }
    });

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Clean up markdown wrapper if any
    let cleanedText = responseText.trim();
    if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
    }

    let parsedData;
    try {
      parsedData = JSON.parse(cleanedText);
    } catch (parseErr) {
      console.error('JSON Parsing Error. Raw response:', responseText);
      return res.status(500).json({
        success: false,
        error: 'Gemini returned invalid response format. Please try regenerating.'
      });
    }

    res.json({
      success: true,
      data: parsedData
    });

  } catch (error) {
    console.error('Error in /api/generate-futureme:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'FutureMe could not respond right now. Try again.'
    });
  }
});

/**
 * Route: POST /api/chat-futureme
 * Description: Chat in real-time with FutureMe.
 */
app.post('/api/chat-futureme', async (req, res) => {
  if (!checkApiKey(res)) return;

  try {
    const { userProfile, chatHistory, question } = req.body;

    if (!userProfile || !question) {
      return res.status(400).json({
        success: false,
        error: 'Missing required chat parameters.'
      });
    }

    const { name, age, goal, struggle, oneYearVision, tone } = userProfile;

    // Build chat history text block
    let chatHistoryBlock = '';
    if (chatHistory && chatHistory.length > 0) {
      chatHistoryBlock = chatHistory.map(entry => {
        const author = entry.role === 'user' ? name : 'FutureMe';
        return `${author}: ${entry.message}`;
      }).join('\n');
    } else {
      chatHistoryBlock = 'No recent chat history.';
    }

    const prompt = `You are FutureMe, the future version of the user who already achieved their one-year vision. Reply directly to the user’s question. Be personal, sharp, honest, and useful. Do not sound like a normal AI assistant. Do not mention that you are Gemini or an AI model. Speak like the future self.

User profile:
Name: ${name}
Age: ${age}
Goal: ${goal}
Struggle: ${struggle}
One-year vision: ${oneYearVision}
Tone: ${tone}

Recent chat history:
${chatHistoryBlock}

Current question:
${question}

Reply in 2-5 short paragraphs. Give at least one clear action.`;

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const replyText = result.response.text().trim();

    res.json({
      success: true,
      reply: replyText
    });

  } catch (error) {
    console.error('Error in /api/chat-futureme:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'FutureMe could not respond right now. Try again.'
    });
  }
});

// Fallback path to serve index.html for undefined requests
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start listening
app.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`🚀 FutureMe application running on port ${PORT}`);
  console.log(`👉 Access the app at: http://localhost:${PORT}`);
  console.log(`==================================================\n`);
});
