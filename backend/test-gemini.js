const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
console.log('Using API Key:', apiKey ? apiKey.substring(0, 10) + '...' : 'none');

const genAI = new GoogleGenerativeAI(apiKey);

async function run() {
  console.log('\n--- Testing gemini-2.5-flash ---');
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent('Hello');
    console.log('SUCCESS with gemini-2.5-flash! Response:', result.response.text().trim());
  } catch (e) {
    console.error('FAILED with gemini-2.5-flash:', e.message);
  }

  console.log('\n--- Testing gemini-1.5-flash ---');
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent('Hello');
    console.log('SUCCESS with gemini-1.5-flash! Response:', result.response.text().trim());
  } catch (e) {
    console.error('FAILED with gemini-1.5-flash:', e.message);
  }
}
run();
