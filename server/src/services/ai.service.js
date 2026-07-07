const { OpenAI } = require('openai');
const fs = require('fs');

const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY || 'mock-key';
  return new OpenAI({ apiKey: apiKey === 'mock-key' ? 'dummy' : apiKey });
};

/**
 * Transcribes audio file using OpenAI Whisper.
 * Falls back to mock if OPENAI_API_KEY is not configured.
 */
const transcribeAudio = async (filePath) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || apiKey === 'mock-key') {
    console.log('[AI Service] Mocking Whisper Transcription...');
    // Mock response based on typical sample queries
    const mocks = [
      "Paracetamol 650 one tablet morning and night after food for five days. Drink plenty of water.",
      "Azithromycin 500 subah khali pet teen din tak. Dahi mat khana.",
      "Amoxicillin 250 mg thrice daily before food for one week. Avoid cold drinks."
    ];
    return mocks[Math.floor(Math.random() * mocks.length)];
  }

  try {
    const openai = getOpenAIClient();
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: 'whisper-1',
    });
    return transcription.text;
  } catch (error) {
    console.error('Whisper Transcription Error:', error);
    throw new Error('Failed to transcribe audio: ' + error.message);
  }
};

/**
 * Parses raw text transcript into structured prescription details.
 * Performs validation and assigns a confidence score.
 */
const extractPrescriptionData = async (transcriptText) => {
  const apiKey = process.env.OPENAI_API_KEY;
  const systemPrompt = `You are a clinical AI assistant. Extract structured medical prescription information from the following doctor's voice transcript.
The transcript may be in English, Hindi, or Hinglish (Hindi written in Latin script).
Normalize all medicine details and instructions into English.

You MUST respond with a JSON object that adheres strictly to this schema:
{
  "medicines": [
    {
      "name": "string (name of the medicine, capitalize first letter)",
      "strength": "string (strength e.g. '650 mg', '500 mg')",
      "dosage": "string (dosage e.g. '1 tablet', '2 drops', '5 ml')",
      "timing": ["string (e.g. 'morning', 'afternoon', 'night')"],
      "frequency": "string (e.g. 'twice daily', 'once daily', 'thrice daily')",
      "duration": "string (e.g. '5 days', '3 days')",
      "foodRelation": "string (e.g. 'after food', 'before food', 'with food')"
    }
  ],
  "precautions": ["string (general precautions, precautions, or special warnings)"],
  "confidenceScore": 0.0 to 1.0 (float reflecting clarity of transcription, completeness, and lack of contradictions)
}

If any key fields (medicine name, duration, dosage, frequency) are missing, ambiguous, or if there is uncertainty, lower the confidenceScore accordingly.`;

  if (!apiKey || apiKey === 'mock-key') {
    console.log('[AI Service] Mocking GPT Structured Output...');
    // Return structured mock
    if (transcriptText.toLowerCase().includes('paracetamol')) {
      return {
        medicines: [{
          name: 'Paracetamol',
          strength: '650 mg',
          dosage: '1 tablet',
          timing: ['morning', 'night'],
          frequency: 'twice daily',
          duration: '5 days',
          foodRelation: 'after food'
        }],
        precautions: ['Drink plenty of water'],
        confidenceScore: 0.95
      };
    } else if (transcriptText.toLowerCase().includes('azithromycin')) {
      return {
        medicines: [{
          name: 'Azithromycin',
          strength: '500 mg',
          dosage: '1 tablet',
          timing: ['morning'],
          frequency: 'once daily',
          duration: '3 days',
          foodRelation: 'before food'
        }],
        precautions: ['Avoid eating dairy products near consumption time'],
        confidenceScore: 0.92
      };
    } else {
      return {
        medicines: [{
          name: 'Amoxicillin',
          strength: '250 mg',
          dosage: '1 capsule',
          timing: ['morning', 'afternoon', 'night'],
          frequency: 'thrice daily',
          duration: '7 days',
          foodRelation: 'before food'
        }],
        precautions: ['Avoid cold drinks', 'Complete full course'],
        confidenceScore: 0.88
      };
    }
  }

  try {
    const openai = getOpenAIClient();
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Voice transcript: "${transcriptText}"` }
      ],
      response_format: { type: 'json_object' }
    });

    const parsed = JSON.parse(response.choices[0].message.content);
    return parsed;
  } catch (error) {
    console.error('GPT Structured Extraction Error:', error);
    throw new Error('Failed to parse structured prescription: ' + error.message);
  }
};

/**
 * Validates the extracted JSON object against critical rules.
 * Generates clear validation warnings for the doctor.
 */
const validatePrescriptionData = (data) => {
  const warnings = [];
  let isValid = true;

  if (!data.medicines || !Array.isArray(data.medicines) || data.medicines.length === 0) {
    warnings.push('No medicines could be identified in the prescription.');
    isValid = false;
  } else {
    const names = new Set();
    data.medicines.forEach((med, index) => {
      const idx = index + 1;
      if (!med.name || med.name.trim() === '') {
        warnings.push(`Medicine #${idx} is missing a name.`);
        isValid = false;
      } else {
        if (names.has(med.name.toLowerCase())) {
          warnings.push(`Duplicate medicine identified: ${med.name}`);
        }
        names.add(med.name.toLowerCase());
      }

      if (!med.dosage || med.dosage.trim() === '') {
        warnings.push(`Medicine "${med.name || idx}" is missing dosage details.`);
      }

      if (!med.duration || med.duration.trim() === '') {
        warnings.push(`Medicine "${med.name || idx}" is missing treatment duration.`);
      }
    });
  }

  // Check confidence score
  const confidence = data.confidenceScore !== undefined ? data.confidenceScore : 1.0;
  if (confidence < 0.90) {
    warnings.push(`AI confidence is low (${Math.round(confidence * 100)}%). Please review carefully.`);
  }

  return {
    isValid,
    warnings,
    confidencePercentage: Math.round(confidence * 100)
  };
};

module.exports = {
  transcribeAudio,
  extractPrescriptionData,
  validatePrescriptionData
};
