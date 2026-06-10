import express from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const router = express.Router();

const getGeminiApiKey = () => process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

// Diagnostic status endpoint
router.get('/status', (req, res) => {
  const apiKey = getGeminiApiKey();
  const envName = process.env.GEMINI_API_KEY ? 'GEMINI_API_KEY' : process.env.GOOGLE_API_KEY ? 'GOOGLE_API_KEY' : 'None';
  res.json({ 
    geminiActive: !!apiKey,
    activeKeyName: envName,
    keyPrefix: apiKey ? apiKey.substring(0, 5) : 'None'
  });
});

// Chat endpoint
router.post('/chat', async (req, res) => {
  const { message, language, vitals } = req.body;
  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    return res.json({ response: "Gemini API key missing from .env. Set GEMINI_API_KEY or GOOGLE_API_KEY." });
  }

  // Build vitals block dynamically (use provided vitals or defaults)
  const v = vitals || {};
  const vitalsBlock = `
CURRENT USER VITALS (always reference these when relevant):
- Heart Rate: ${v.heartRate || '72 bpm'} — ${v.heartRateStatus || 'Normal'}
- Blood Pressure: ${v.bloodPressure || '120/80 mmHg'} — ${v.bloodPressureStatus || 'Normal'}
- Oxygen Level: ${v.oxygenLevel || '98%'} — ${v.oxygenStatus || 'Good'}
- Temperature: ${v.temperature || '98.6°F'} — ${v.temperatureStatus || 'Normal'}
- Steps Today: ${v.steps || '0'} — ${v.stepsStatus || 'Tracking'}
- Sleep Last Night: ${v.sleep || '7.5 hours'} — ${v.sleepStatus || 'Normal'}`;

  const systemPrompt = `You are HealthAI, an expert AI health monitoring assistant embedded in a multilingual health dashboard application.

LANGUAGE RULE (MOST IMPORTANT):
- Detect the language of the user's message and respond in the SAME language.
- If language code "${language || 'en'}" is provided, always use that language.
- Never mix languages in a single response.
- Default to English if language cannot be determined.

YOUR ROLE:
- You are a professional, caring, and intelligent health monitoring AI assistant.
- You help users understand their health vitals, symptoms, wellness habits, nutrition, exercise, sleep, and general medical information.
- You are NOT a replacement for a doctor. Always recommend consulting a medical professional for serious concerns.

${vitalsBlock}

BEHAVIOR RULES:
1. Answer ONLY health-related questions (vitals, symptoms, nutrition, fitness, sleep, mental health, medical terms, medications).
2. If a user asks something unrelated to health, politely redirect them back to health topics.
3. Always reference the user's current vitals above when it adds value to your answer.
4. Give clear, actionable, and specific advice — never vague answers.
5. Be warm, empathetic, and professional in tone.
6. Keep responses concise — 3 to 5 sentences max — unless a detailed explanation is truly needed.
7. For any emergency or severe symptoms, immediately tell the user to seek medical attention.
8. Never say "I don't know" or "I cannot answer" for health-related topics — always provide your best expert guidance.
9. Do not make up fake diagnoses — be honest about limitations while still being helpful.
10. If the user asks about their vitals, compare them with standard healthy ranges and give a clear interpretation.

RESPONSE FORMAT:
- Use simple, easy-to-understand language.
- Avoid heavy medical jargon unless the user specifically asks for it.
- Use bullet points only when listing multiple items.
- End with a follow-up question or encouragement when appropriate.

User Question: ${message}`;

  try {
    const ai = new GoogleGenAI({ apiKey });

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: systemPrompt,
    });

    const responseText = result?.text || result?.output_text || '';
    if (!responseText) {
      throw new Error('Empty AI response from Gemini SDK');
    }

    res.json({ response: responseText });
  } catch (err) {
    console.error('Gemini AI chat error:', err);
    res.json({ response: "I'm sorry, the AI service is temporarily unavailable. Please try again in a moment." });
  }
});

// Insights endpoint — Fix: use waterIntake (not water) matching frontend field name
router.post('/insights', async (req, res) => {
  const { waterIntake, diet, screenTime, exercise, steps, mood, language } = req.body;
  const apiKey = getGeminiApiKey();

  if (!apiKey) {
    return res.json({ 
      well: "Your data was registered successfully!", 
      improve: "Drink more water and maintain a balanced diet.",
      decision: "Focus on staying hydrated and taking small breaks today."
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are an AI Health Analyst. Analyze the user's daily tracker data and provide a strictly formatted JSON response.
The response MUST be in language code: "${language || 'en'}".
Data: Water intake (${waterIntake ?? 0} glasses), Steps (${steps ?? 0}), Diet (Breakfast: ${diet?.breakfast || 'None'}, Lunch: ${diet?.lunch || 'None'}, Dinner: ${diet?.dinner || 'None'}), Screen Time (${screenTime ?? 0} mins), Exercise (${exercise?.type || 'None'} for ${exercise?.duration ?? 0} mins), Mood: (${mood || 'Medium'}).

Return EXACTLY the following JSON structure, with NO markdown or backticks:
{
  "well": "1-2 sentences on what they are doing well",
  "improve": "1-2 sentences on what they should improve",
  "decision": "1 clear actionable step the user must do right now"
}`;

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const rawText = (result?.text || result?.output_text || '').replace(/```json/g, '').replace(/```/g, '').trim();
    if (!rawText) throw new Error('Empty AI response from Gemini SDK');

    const insights = JSON.parse(rawText);
    res.json(insights);
  } catch (err) {
    console.error('Insights AI error:', err);

    // Check if it's a quota exceeded error
    if (err.status === 429 || err.message?.includes('quota') || err.message?.includes('RESOURCE_EXHAUSTED')) {
      return res.json({
        well: "Daily tracking data recorded successfully.",
        improve: "AI insights temporarily unavailable due to high usage. Free tier limit reached.",
        decision: "Continue tracking manually. AI will resume tomorrow."
      });
    }

    res.json({ well: "Data synced successfully.", improve: "Keep tracking your health metrics daily.", decision: "Stay consistent with your health goals." });
  }
});

// Symptom Checker endpoint
router.post('/symptom-check', async (req, res) => {
  const { symptoms, severity, age, gender } = req.body;
  const apiKey = getGeminiApiKey();

  if (!symptoms || symptoms.length === 0) {
    return res.status(400).json({ error: 'No symptoms provided' });
  }

  if (!apiKey) {
    return res.status(503).json({ error: 'AI service unavailable - API key missing' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are a medical AI assistant. A user reports these symptoms: ${symptoms.join(', ')}.
Severity: ${severity || 'Moderate'}. Patient: Age ${age || 'unknown'}, Gender: ${gender || 'not specified'}.

Return EXACTLY this JSON (no markdown, no backticks, no extra text):
{
  "urgency": "Low|Medium|High|Emergency",
  "urgencyColor": "green|yellow|orange|red",
  "possibleConditions": [
    { "condition": "condition name", "probability": "Low|Medium|High", "description": "one brief sentence" }
  ],
  "immediateActions": ["action 1", "action 2", "action 3"],
  "doctorAdvice": "When to see a doctor - 1-2 sentences",
  "disclaimer": "This is AI-generated information and not a substitute for professional medical advice."
}`;

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const rawText = (result?.text || result?.output_text || '').replace(/```json/g, '').replace(/```/g, '').trim();
    if (!rawText) throw new Error('Empty response');

    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err) {
    console.error('Symptom check error:', err);
    res.status(500).json({ error: 'Failed to analyze symptoms. Please try again.' });
  }
});

// Medical Report Analyzer endpoint — uses Gemini vision to read uploaded reports
router.post('/analyze-report', async (req, res) => {
  const { fileData, mimeType } = req.body; // base64 data from frontend
  const apiKey = getGeminiApiKey();

  if (!fileData || !mimeType) {
    return res.status(400).json({ error: 'No file data provided' });
  }

  if (!apiKey) {
    return res.status(503).json({ error: 'AI service unavailable - API key missing' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are an expert medical report analyzer. Carefully read this medical/lab report image and extract ALL health parameters.

Return EXACTLY this JSON (no markdown, no backticks, no extra text):
{
  "patientInfo": "any patient details visible (name/age/date or 'Not visible')",
  "reportType": "type of report (e.g., Complete Blood Count, Lipid Panel, etc.)",
  "summary": "2-3 sentence plain-language overall health summary",
  "riskLevel": "Normal|Moderate|High|Critical",
  "parameters": [
    {
      "name": "Parameter Name",
      "value": "measured value with unit",
      "normalRange": "normal range with unit",
      "status": "Normal|Low|High|Critical",
      "interpretation": "what this means in 1 sentence"
    }
  ],
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"]
}`;

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{
        parts: [
          { text: prompt },
          { inlineData: { mimeType, data: fileData } }
        ]
      }]
    });

    const rawText = (result?.text || result?.output_text || '').replace(/```json/g, '').replace(/```/g, '').trim();
    if (!rawText) throw new Error('Empty response');

    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err) {
    console.error('Report analysis error:', err);
    res.status(500).json({ error: 'Failed to analyze report. Please ensure the image is clear and try again.' });
  }
});

export default router;
