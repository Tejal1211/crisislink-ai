const { GoogleGenerativeAI } = require('@google/generative-ai');

const getGemini = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not configured');
  return new GoogleGenerativeAI(apiKey);
};

const analyzeEmergency = async (req, res) => {
  try {
    const { text, type, context } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text is required for analysis' });
    }

    const genAI = getGemini();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `You are an emergency response AI assistant. Analyze the following emergency report and provide:
1. Severity level (low/medium/high/critical)
2. Emergency category (Fire/Medical/Theft/Harassment/Security Threat/Disaster/Other)
3. Immediate advice (2-3 actionable steps)
4. Risk assessment (brief paragraph)
5. Fake alert probability (0-100%)

Emergency Report: "${text}"
${type ? `Reported Type: ${type}` : ''}
${context ? `Additional Context: ${context}` : ''}

Respond ONLY with valid JSON in this exact format:
{
  "severity": "high",
  "category": "Fire",
  "severityScore": 85,
  "immediateAdvice": ["Call 911 immediately", "Evacuate the area", "Do not re-enter"],
  "riskAssessment": "Brief risk assessment here",
  "fakeAlertProbability": 5,
  "summary": "One line admin summary",
  "translation": null
}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    // Parse JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid AI response format');
    }

    const analysis = JSON.parse(jsonMatch[0]);
    res.json({ analysis, raw: responseText });
  } catch (error) {
    console.error('AI analyze error:', error);
    // Fallback response if AI fails
    res.json({
      analysis: {
        severity: 'medium',
        category: 'Other',
        severityScore: 50,
        immediateAdvice: ['Stay calm', 'Contact emergency services', 'Move to safety'],
        riskAssessment: 'Unable to perform detailed AI analysis at this time. Please contact emergency services.',
        fakeAlertProbability: 20,
        summary: 'Emergency reported - manual review required',
        translation: null,
      },
      error: 'AI service temporarily unavailable, using fallback analysis',
    });
  }
};

const getEmergencyAdvice = async (req, res) => {
  try {
    const { emergencyType, severity, description } = req.body;

    const genAI = getGemini();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `As an emergency response expert, provide detailed safety advice for:
Emergency Type: ${emergencyType}
Severity: ${severity}
Description: ${description}

Provide:
1. Immediate actions (numbered list)
2. What NOT to do
3. How to help others
4. When to expect help

Keep it concise, clear, and actionable. Format as JSON:
{
  "immediateActions": ["action1", "action2"],
  "doNotDo": ["avoid1", "avoid2"],
  "helpingOthers": ["tip1", "tip2"],
  "expectedHelp": "timeframe and what to expect"
}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const advice = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    res.json({ advice });
  } catch (error) {
    console.error('AI advice error:', error);
    res.status(500).json({ error: error.message });
  }
};

const translateEmergency = async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;

    const genAI = getGemini();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `Translate the following emergency message to ${targetLanguage}. Return ONLY the translation, nothing else:

"${text}"`;

    const result = await model.generateContent(prompt);
    const translation = result.response.text().trim();

    res.json({ translation, originalText: text, targetLanguage });
  } catch (error) {
    console.error('Translation error:', error);
    res.status(500).json({ error: error.message });
  }
};

const generateAdminSummary = async (req, res) => {
  try {
    const { emergencies } = req.body;
    if (!emergencies || !emergencies.length) {
      return res.status(400).json({ error: 'Emergencies data required' });
    }

    const genAI = getGemini();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = `As an emergency response coordinator, analyze these ${emergencies.length} recent emergencies and provide an executive summary:

${JSON.stringify(emergencies.slice(0, 10), null, 2)}

Return JSON:
{
  "overview": "2-3 sentence overview",
  "criticalAlerts": ["alert1", "alert2"],
  "patterns": "identified patterns",
  "recommendations": ["rec1", "rec2"],
  "resourceStatus": "current resource status assessment"
}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const summary = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    res.json({ summary });
  } catch (error) {
    console.error('Admin summary error:', error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = { analyzeEmergency, getEmergencyAdvice, translateEmergency, generateAdminSummary };
