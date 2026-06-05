const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.handler = async (event, context) => {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  // Handle preflight options request
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ success: false, error: 'Method Not Allowed' })
    };
  }

  try {
    const { userProfile, chatHistory, question } = JSON.parse(event.body);

    if (!userProfile || !question) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ success: false, error: 'Missing required chat parameters.' })
      };
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'replace_with_your_gemini_api_key' || apiKey.trim() === '') {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ success: false, error: 'Gemini API Key is missing.' })
      };
    }

    const { name, age, goal, struggle, oneYearVision, tone } = userProfile;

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

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const replyText = result.response.text().trim();

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        reply: replyText
      })
    };

  } catch (error) {
    console.error('Error in chat:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        success: false,
        error: error.message || 'FutureMe could not respond right now. Try again.'
      })
    };
  }
};
