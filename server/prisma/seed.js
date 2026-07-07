require('dotenv').config();
const prisma = require('../src/config/db');
const bcrypt = require('bcryptjs');

async function main() {
  console.log('Seeding database...');

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('SmartRx@1234', salt);

  // 1. Seed Patients
  const patients = [
    {
      id: 'PAT_SAMPLE1',
      passwordHash,
      name: 'Rajesh Kumar',
      phone: '+919988776655',
      email: 'rajesh@gmail.com',
      whatsapp: '+919988776655',
      age: 45,
      gender: 'MALE',
      qrCodeUrl: 'data:image/svg+xml;base64,mock'
    },
    {
      id: 'PAT_SAMPLE2',
      passwordHash,
      name: 'Priya Sharma',
      phone: '+918877665544',
      email: 'priya@gmail.com',
      whatsapp: '+918877665544',
      age: 29,
      gender: 'FEMALE',
      qrCodeUrl: 'data:image/svg+xml;base64,mock'
    }
  ];

  for (const patient of patients) {
    await prisma.patient.upsert({
      where: { id: patient.id },
      update: {},
      create: patient
    });
  }

  // 2. Seed a default Doctor for testing
  const doctorEmail = 'doctor@smartrx.ai';
  const existingDoctor = await prisma.doctor.findUnique({
    where: { email: doctorEmail }
  });

  if (!existingDoctor) {
    const doctorPasswordHash = await bcrypt.hash('Doctor@1234', salt);
    await prisma.doctor.create({
      data: {
        email: doctorEmail,
        passwordHash: doctorPasswordHash,
        name: 'Dr. Vivek Mehta',
        specialization: 'General Physician & Cardiologist',
        phone: '+917766554433'
      }
    });
    console.log('Default Doctor seeded: doctor@smartrx.ai / Doctor@1234');
  }

  console.log('✓ Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
