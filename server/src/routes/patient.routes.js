const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { createPatient, getPatients, getPatientById, getPatientQR } = require('../controllers/patient.controller');

// All patient endpoints require login
router.use(authenticate);

// Doctors can register/search patients
router.post('/', authorize(['DOCTOR']), createPatient);
router.get('/', authorize(['DOCTOR']), getPatients);

// Patient or Doctor can read patient files & QRs
router.get('/:id', getPatientById);
router.get('/:id/qr', getPatientQR);

module.exports = router;
