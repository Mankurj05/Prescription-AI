const QRCode = require('qrcode');
const prisma = require('../config/db');

/**
 * Generates a unique patient ID in the format: PAT_XXXXXX
 * Where XXXXXX is a 6-character random alphanumeric code.
 * Ensures uniqueness by checking the database.
 */
const generateUniquePatientId = async () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let isUnique = false;
  let patientId = '';

  while (!isUnique) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    patientId = `PAT_${code}`;

    // Verify it doesn't exist
    const existing = await prisma.patient.findUnique({
      where: { id: patientId }
    });
    if (!existing) {
      isUnique = true;
    }
  }

  return patientId;
};

/**
 * Generates a Base64 QR Code Data URI containing only {"patientId": "..."}
 */
const generatePatientQRCode = async (patientId) => {
  try {
    const payload = JSON.stringify({ patientId });
    // Generate QR code data URI
    const dataUri = await QRCode.toDataURL(payload, {
      errorCorrectionLevel: 'H',
      width: 400,
      margin: 2,
      color: {
        dark: '#0f172a', // slate-900
        light: '#ffffff'
      }
    });
    return dataUri;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate patient QR code');
  }
};

module.exports = {
  generateUniquePatientId,
  generatePatientQRCode
};
