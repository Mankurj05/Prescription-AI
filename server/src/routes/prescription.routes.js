const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const {
  createPrescription,
  uploadVoicePrescription,
  updatePrescription,
  approvePrescription,
  getPrescriptions,
  getPrescriptionById,
  getDashboardStats
} = require('../controllers/prescription.controller');

// Configure multer storage
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'voice-' + uniqueSuffix + path.extname(file.originalname || '.wav'));
  }
});

const upload = multer({
  storage,
  limits: { 
    fileSize: 10 * 1024 * 1024, // 10MB max limit
    files: 1 // Only allow single file upload
  },
  fileFilter: (req, file, cb) => {
    // Allowed audio file types
    const allowedMimes = [
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/wave',
      'audio/x-wav',
      'audio/webm',
      'audio/ogg',
      'audio/mp4',
      'audio/x-m4a'
    ];
    
    const allowedExtensions = ['.mp3', '.wav', '.webm', '.ogg', '.m4a', '.mp4'];
    
    const fileExtension = path.extname(file.originalname || '').toLowerCase();
    const isValidMime = allowedMimes.includes(file.mimetype);
    const isValidExtension = allowedExtensions.includes(fileExtension);
    
    if (isValidMime && isValidExtension) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only audio files (MP3, WAV, WEBM, OGG, M4A) are allowed.'), false);
    }
  }
});

// All prescription endpoints require login
router.use(authenticate);

// Doctor Dashboard Stats (Must be defined BEFORE general id routes to avoid conflicts)
router.get('/stats', authorize(['DOCTOR']), getDashboardStats);

router.post('/', authorize(['DOCTOR']), createPrescription);
router.post('/:id/voice', authorize(['DOCTOR']), upload.single('audio'), uploadVoicePrescription);
router.put('/:id', authorize(['DOCTOR']), updatePrescription);
router.post('/:id/approve', authorize(['DOCTOR']), approvePrescription);

router.get('/', getPrescriptions);
router.get('/:id', getPrescriptionById);

module.exports = router;
