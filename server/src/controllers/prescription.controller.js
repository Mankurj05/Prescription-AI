const prisma = require('../config/db');
const { transcribeAudio, extractPrescriptionData, validatePrescriptionData } = require('../services/ai.service');
const { dispatchPrescriptionMessages } = require('../services/msg.service');
const fs = require('fs');
const path = require('path');

// 1. Initiate Prescription creation
const createPrescription = async (req, res) => {
  try {
    const { patientId } = req.body;
    const doctorId = req.user.id; // Logged-in doctor ID from auth middleware

    if (!patientId) {
      return res.status(400).json({ error: 'Patient ID is required' });
    }

    const patient = await prisma.patient.findFirst({
      where: { id: patientId, deletedAt: null }
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const prescription = await prisma.prescription.create({
      data: {
        doctorId,
        patientId,
        isApproved: false,
        precautions: []
      },
      include: {
        patient: true
      }
    });

    return res.status(201).json(prescription);
  } catch (error) {
    console.error('Create Prescription Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

// 2. Upload audio and process voice-to-prescription pipeline
const uploadVoicePrescription = async (req, res) => {
  try {
    const { id } = req.params;
    const audioFile = req.file;

    if (!audioFile) {
      return res.status(400).json({ error: 'No audio file uploaded' });
    }

    const prescription = await prisma.prescription.findUnique({
      where: { id },
      include: { patient: true }
    });

    if (!prescription) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    // Step 1: Transcribe via Whisper
    const transcriptText = await transcribeAudio(audioFile.path);

    // Step 2: Extract structured JSON via GPT
    const extractedData = await extractPrescriptionData(transcriptText);

    // Step 3: Run Validation Layer
    const validation = validatePrescriptionData(extractedData);

    // Clean up uploaded temp file
    try {
      fs.unlinkSync(audioFile.path);
    } catch (err) {
      console.error('Failed to delete temp file:', err);
    }

    // Create transcript entry in DB
    await prisma.transcript.create({
      data: {
        prescriptionId: id,
        rawAudioUrl: audioFile.filename || 'local-upload',
        transcriptText,
        confidenceText: `${validation.confidencePercentage}%`,
        metadata: extractedData
      }
    });

    // Update prescription with the confidence score
    const updatedPrescription = await prisma.prescription.update({
      where: { id },
      data: {
        confidenceScore: extractedData.confidenceScore || 1.0,
        precautions: extractedData.precautions || []
      }
    });

    // Save extracted medicines temporarily under this prescription
    // Delete previous temporary medicines if doctor did multiple recordings
    await prisma.prescriptionMedicine.deleteMany({
      where: { prescriptionId: id }
    });

    const createdMedicines = [];
    if (extractedData.medicines && extractedData.medicines.length > 0) {
      for (const med of extractedData.medicines) {
        const dbMed = await prisma.prescriptionMedicine.create({
          data: {
            prescriptionId: id,
            name: med.name,
            strength: med.strength || '',
            dosage: med.dosage || '',
            timing: med.timing || [],
            frequency: med.frequency || '',
            duration: med.duration || '',
            foodRelation: med.foodRelation || ''
          }
        });
        createdMedicines.push(dbMed);
      }
    }

    return res.json({
      prescriptionId: id,
      transcriptText,
      confidenceScore: extractedData.confidenceScore || 1.0,
      medicines: createdMedicines,
      precautions: extractedData.precautions || [],
      validation
    });
  } catch (error) {
    console.error('Audio Processing Error:', error);
    // Cleanup file in case of crash
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {}
    }
    return res.status(500).json({ error: error.message });
  }
};

// 3. Edit medicines and precautions on the draft prescription
const updatePrescription = async (req, res) => {
  try {
    const { id } = req.params;
    const { medicines, precautions } = req.body;

    const prescription = await prisma.prescription.findUnique({
      where: { id }
    });

    if (!prescription) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    // Update precautions
    if (precautions) {
      await prisma.prescription.update({
        where: { id },
        data: { precautions }
      });
    }

    // Rebuild medicines array
    if (medicines) {
      await prisma.prescriptionMedicine.deleteMany({
        where: { prescriptionId: id }
      });

      for (const med of medicines) {
        await prisma.prescriptionMedicine.create({
          data: {
            prescriptionId: id,
            name: med.name,
            strength: med.strength || '',
            dosage: med.dosage || '',
            timing: med.timing || [],
            frequency: med.frequency || '',
            duration: med.duration || '',
            foodRelation: med.foodRelation || ''
          }
        });
      }
    }

    const updated = await prisma.prescription.findUnique({
      where: { id },
      include: {
        medicines: true,
        patient: true
      }
    });

    return res.json(updated);
  } catch (error) {
    console.error('Update Prescription Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

// 4. Approve and send prescription via messaging queue
const approvePrescription = async (req, res) => {
  try {
    const { id } = req.params;

    const prescription = await prisma.prescription.findUnique({
      where: { id }
    });

    if (!prescription) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    // Mark as approved
    const approvedPrescription = await prisma.prescription.update({
      where: { id },
      data: {
        isApproved: true,
        approvedAt: new Date()
      }
    });

    // Trigger communication engine
    const dispatchLogs = await dispatchPrescriptionMessages(id);

    return res.json({
      success: true,
      prescription: approvedPrescription,
      dispatchLogs
    });
  } catch (error) {
    console.error('Approval & Dispatch Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

// 5. Get list of all prescriptions
const getPrescriptions = async (req, res) => {
  try {
    const { patientId, isApproved, search } = req.query;

    let whereClause = { deletedAt: null };

    if (req.user.role === 'DOCTOR') {
      whereClause.doctorId = req.user.id;
    } else {
      // Patient user can only view their own history
      whereClause.patientId = req.user.id;
    }

    if (patientId) {
      whereClause.patientId = patientId;
    }

    if (isApproved !== undefined) {
      whereClause.isApproved = isApproved === 'true';
    }

    if (search) {
      whereClause.OR = [
        { patient: { name: { contains: search, mode: 'insensitive' } } },
        { medicines: { some: { name: { contains: search, mode: 'insensitive' } } } }
      ];
    }

    const prescriptions = await prisma.prescription.findMany({
      where: whereClause,
      include: {
        patient: {
          select: { name: true, phone: true, id: true }
        },
        doctor: {
          select: { name: true, specialization: true }
        },
        medicines: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return res.json(prescriptions);
  } catch (error) {
    console.error('List Prescriptions Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

// 6. Get detailed prescription by ID
const getPrescriptionById = async (req, res) => {
  try {
    const { id } = req.params;

    const prescription = await prisma.prescription.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: { select: { name: true, email: true, phone: true, specialization: true } },
        medicines: true,
        transcripts: true,
        messageLogs: true
      }
    });

    if (!prescription) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    // Generate simplified patient-friendly daily schedule on-the-fly
    const schedule = {
      morning: [],
      afternoon: [],
      night: []
    };

    prescription.medicines.forEach(med => {
      if (med.timing && med.timing.length > 0) {
        med.timing.forEach(time => {
          const t = time.toLowerCase().trim();
          if (schedule[t]) {
            schedule[t].push({
              name: med.name,
              strength: med.strength,
              dosage: med.dosage,
              foodRelation: med.foodRelation,
              duration: med.duration
            });
          }
        });
      }
    });

    return res.json({
      ...prescription,
      schedule
    });
  } catch (error) {
    console.error('Get Prescription Details Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

// 7. Get dashboard stats for Doctors
const getDashboardStats = async (req, res) => {
  try {
    const doctorId = req.user.id;

    // Total prescriptions
    const totalPrescriptions = await prisma.prescription.count({
      where: { doctorId, deletedAt: null }
    });

    // Prescriptions created today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayPrescriptions = await prisma.prescription.count({
      where: {
        doctorId,
        createdAt: { gte: startOfToday },
        deletedAt: null
      }
    });

    // Total patients served
    const distinctPatients = await prisma.prescription.groupBy({
      by: ['patientId'],
      where: { doctorId, deletedAt: null }
    });
    const totalPatientsServed = distinctPatients.length;

    // Delivery channel log counts
    const messageLogs = await prisma.messageLog.groupBy({
      by: ['channel', 'status'],
      where: {
        prescription: {
          doctorId,
          deletedAt: null
        }
      },
      _count: true
    });

    const stats = {
      totalPrescriptions,
      todayPrescriptions,
      totalPatientsServed,
      smsSent: 0,
      whatsappSent: 0,
      emailsSent: 0
    };

    messageLogs.forEach(log => {
      if (log.status === 'SENT') {
        if (log.channel === 'SMS') stats.smsSent = log._count;
        if (log.channel === 'WHATSAPP') stats.whatsappSent = log._count;
        if (log.channel === 'EMAIL') stats.emailsSent = log._count;
      }
    });

    // Load monthly aggregated numbers for the dashboard chart
    // We can group by date for the last 7 days
    const chartData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const startOfDay = new Date(d);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(d);
      endOfDay.setHours(23, 59, 59, 999);

      const count = await prisma.prescription.count({
        where: {
          doctorId,
          createdAt: { gte: startOfDay, lte: endOfDay },
          deletedAt: null
        }
      });

      chartData.push({
        date: startOfDay.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        count
      });
    }

    return res.json({
      stats,
      chartData
    });
  } catch (error) {
    console.error('Stats Loading Error:', error);
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createPrescription,
  uploadVoicePrescription,
  updatePrescription,
  approvePrescription,
  getPrescriptions,
  getPrescriptionById,
  getDashboardStats
};
