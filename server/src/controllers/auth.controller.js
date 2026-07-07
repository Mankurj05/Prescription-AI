const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { generateUniquePatientId, generatePatientQRCode } = require('../services/qr.service');

const register = async (req, res) => {
  try {
    const { role, email, password, name, phone, specialization, age, gender, whatsapp } = req.body;

    if (!role || !email || !password || !name) {
      return res.status(400).json({ error: 'Role, email, password, and name are required' });
    }

    if (role !== 'DOCTOR' && role !== 'PATIENT') {
      return res.status(400).json({ error: 'Invalid role. Must be DOCTOR or PATIENT' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      console.error('JWT_SECRET environment variable is not configured');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    if (role === 'DOCTOR') {
      const existing = await prisma.doctor.findUnique({ where: { email } });
      if (existing) {
        return res.status(400).json({ error: 'Email already registered' });
      }

      const doctor = await prisma.doctor.create({
        data: {
          email,
          passwordHash,
          name,
          phone,
          specialization
        }
      });

      const token = jwt.sign({ id: doctor.id, role: 'DOCTOR' }, JWT_SECRET, { expiresIn: '7d' });

      return res.status(201).json({
        token,
        user: {
          id: doctor.id,
          name: doctor.name,
          email: doctor.email,
          role: 'DOCTOR'
        }
      });
    } else {
      // PATIENT registration
      if (!phone) {
        return res.status(400).json({ error: 'Mobile number is required for patients' });
      }

      const existingPhone = await prisma.patient.findUnique({ where: { phone } });
      if (existingPhone) {
        return res.status(400).json({ error: 'Mobile number already registered' });
      }

      const existingEmail = email ? await prisma.patient.findUnique({ where: { email } }) : null;
      if (existingEmail) {
        return res.status(400).json({ error: 'Email already registered for another patient' });
      }

      // Generate Patient unique ID & QR Code payload
      const patientId = await generateUniquePatientId();
      const qrCodeUrl = await generatePatientQRCode(patientId);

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

      const token = jwt.sign({ id: patient.id, role: 'PATIENT' }, JWT_SECRET, { expiresIn: '7d' });

      return res.status(201).json({
        token,
        user: {
          id: patient.id,
          name: patient.name,
          phone: patient.phone,
          email: patient.email,
          role: 'PATIENT',
          qrCodeUrl
        }
      });
    }
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      console.error('JWT_SECRET environment variable is not configured');
      return res.status(500).json({ error: 'Server configuration error' });
    }

    // 1. Try finding Doctor
    let user = await prisma.doctor.findUnique({ where: { email } });
    let role = 'DOCTOR';

    // 2. Try Patient if not Doctor
    if (!user) {
      user = await prisma.patient.findFirst({ where: { email } });
      role = 'PATIENT';
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify Password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, role }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role,
        qrCodeUrl: role === 'PATIENT' ? user.qrCodeUrl : undefined
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  register,
  login
};
