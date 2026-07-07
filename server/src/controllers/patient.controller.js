const bcrypt = require('bcryptjs');
const prisma = require('../config/db');
const { generateUniquePatientId, generatePatientQRCode } = require('../services/qr.service');

// Register a patient from doctor workspace
const createPatient = async (req, res) => {
  try {
    const { name, phone, email, whatsapp, age, gender } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ error: 'Name and phone number are required' });
    }

    const existingPhone = await prisma.patient.findUnique({ where: { phone } });
    if (existingPhone) {
      return res.status(400).json({ error: 'Mobile number already registered' });
    }

    if (email) {
      const existingEmail = await prisma.patient.findUnique({ where: { email } });
      if (existingEmail) {
        return res.status(400).json({ error: 'Email already registered for another patient' });
      }
    }

    const patientId = await generateUniquePatientId();
    const qrCodeUrl = await generatePatientQRCode(patientId);

    // Create a default secure password for patients registered by doctors
    const defaultPassword = `SmartRx@${phone.slice(-4)}`;
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(defaultPassword, salt);

    const patient = await prisma.patient.create({
      data: {
        id: patientId,
        passwordHash,
        name,
        phone,
        email: email || null,
        whatsapp: whatsapp || null,
        age: age ? parseInt(age) : null,
        gender: gender || null,
        qrCodeUrl
      }
    });

    return res.status(201).json({
      success: true,
      patient: {
        id: patient.id,
        name: patient.name,
        phone: patient.phone,
        email: patient.email,
        whatsapp: patient.whatsapp,
        age: patient.age,
        gender: patient.gender,
        qrCodeUrl
      }
    });
  } catch (error) {
    console.error('Create Patient Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

// Search/List patients
const getPatients = async (req, res) => {
  try {
    const { search } = req.query;

    let whereClause = { deletedAt: null };
    if (search) {
      whereClause = {
        deletedAt: null,
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
          { id: { contains: search, mode: 'insensitive' } }
        ]
      };
    }

    const patients = await prisma.patient.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' }
    });

    return res.json(patients);
  } catch (error) {
    console.error('List Patients Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

// Retrieve a single patient by ID (including prescription history)
const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await prisma.patient.findFirst({
      where: { id, deletedAt: null },
      include: {
        prescriptions: {
          orderBy: { createdAt: 'desc' },
          include: {
            doctor: {
              select: { name: true, specialization: true }
            },
            medicines: true
          }
        }
      }
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    return res.json(patient);
  } catch (error) {
    console.error('Get Patient Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

// Fetch QR Code Base64 SVG/PNG Data URL
const getPatientQR = async (req, res) => {
  try {
    const { id } = req.params;

    const patient = await prisma.patient.findFirst({
      where: { id, deletedAt: null }
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    // Regenerate QR just in case it wasn't saved or is outdated
    const qrCodeDataUri = await generatePatientQRCode(patient.id);

    return res.json({ qrCodeDataUri });
  } catch (error) {
    console.error('Get QR Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createPatient,
  getPatients,
  getPatientById,
  getPatientQR
};
