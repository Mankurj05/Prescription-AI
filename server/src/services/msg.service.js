const twilio = require('twilio');
const nodemailer = require('nodemailer');
const prisma = require('../config/db');

// Helper to format medicine list for different channels
const formatMedicinesForSMS = (medicines) => {
  return medicines.map(med => {
    const timingStr = med.timing && med.timing.length ? med.timing.join(' + ') : 'As directed';
    return `${med.name} ${med.strength || ''}\n${timingStr}\n${med.foodRelation || ''}\n${med.duration || ''}`;
  }).join('\n\n');
};

const formatMedicinesForWhatsApp = (medicines) => {
  return medicines.map(med => {
    const timingStr = med.timing && med.timing.length ? med.timing.join(' + ') : 'As directed';
    return `*${med.name} ${med.strength || ''}*\nSchedule: ${timingStr} (${med.frequency || ''})\nRelation: ${med.foodRelation || ''}\nDuration: ${med.duration || ''}`;
  }).join('\n\n');
};

const generateEmailHtml = (prescription, doctorName, patient, medicines) => {
  const medicineRows = medicines.map(med => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">${med.name} ${med.strength || ''}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${med.dosage || ''}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-transform: capitalize;">${med.timing ? med.timing.join(', ') : ''}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${med.frequency || ''}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${med.foodRelation || ''}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: 500;">${med.duration || ''}</td>
    </tr>
  `).join('');

  const scheduleHTML = ['morning', 'afternoon', 'night'].map(time => {
    const icon = time === 'morning' ? '☀️' : time === 'afternoon' ? '🌤️' : '🌙';
    const list = medicines.filter(med => med.timing && med.timing.includes(time));
    if (list.length === 0) return '';
    return `
      <div style="margin-bottom: 15px; padding: 12px; border-radius: 8px; background-color: #f8fafc; border-left: 4px solid #3b82f6;">
        <strong style="text-transform: capitalize; font-size: 16px; color: #1e3a8a;">${icon} ${time} Schedule:</strong>
        <ul style="margin: 5px 0 0 20px; padding: 0;">
          ${list.map(med => `<li style="margin: 4px 0; color: #334155;">${med.name} ${med.strength || ''} (${med.dosage || '1 unit'})</li>`).join('')}
        </ul>
      </div>
    `;
  }).join('');

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; padding: 25px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
      <div style="text-align: center; border-bottom: 2px solid #3b82f6; padding-bottom: 15px; margin-bottom: 20px;">
        <h2 style="color: #1e3a8a; margin: 0;">SmartRx AI Digital Prescription</h2>
        <span style="color: #64748b; font-size: 14px;">Prescription ID: ${prescription.id}</span>
      </div>

      <div style="margin-bottom: 20px; font-size: 15px; color: #334155;">
        <p><strong>Doctor:</strong> Dr. ${doctorName}</p>
        <p><strong>Patient Name:</strong> ${patient.name} (ID: ${patient.id})</p>
        <p><strong>Age/Gender:</strong> ${patient.age || 'N/A'} / ${patient.gender || 'N/A'}</p>
        <p><strong>Date:</strong> ${new Date(prescription.approvedAt || prescription.createdAt).toLocaleDateString()}</p>
      </div>

      <h3 style="color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px;">Medicines</h3>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px; text-align: left;">
        <thead>
          <tr style="background-color: #f1f5f9;">
            <th style="padding: 10px; border-bottom: 2px solid #cbd5e1;">Name</th>
            <th style="padding: 10px; border-bottom: 2px solid #cbd5e1;">Dosage</th>
            <th style="padding: 10px; border-bottom: 2px solid #cbd5e1;">Timing</th>
            <th style="padding: 10px; border-bottom: 2px solid #cbd5e1;">Frequency</th>
            <th style="padding: 10px; border-bottom: 2px solid #cbd5e1;">Food Relation</th>
            <th style="padding: 10px; border-bottom: 2px solid #cbd5e1;">Duration</th>
          </tr>
        </thead>
        <tbody>
          ${medicineRows}
        </tbody>
      </table>

      ${scheduleHTML ? `
        <h3 style="color: #1e3a8a; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px; margin-top: 25px;">Daily Schedule</h3>
        ${scheduleHTML}
      ` : ''}

      ${prescription.precautions && prescription.precautions.length > 0 ? `
        <div style="margin-top: 25px; padding: 15px; border-radius: 8px; background-color: #fffaf0; border: 1px solid #feebc8;">
          <h4 style="color: #dd6b20; margin: 0 0 8px 0; font-size: 15px;">⚠️ Precautions / Special Instructions:</h4>
          <ul style="margin: 0; padding-left: 20px; color: #7b341e; font-size: 14px;">
            ${prescription.precautions.map(p => `<li style="margin: 4px 0;">${p}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <div style="margin-top: 30px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px;">
        <p>This is an AI-assisted prescription approved by Dr. ${doctorName}.</p>
        <p>© SmartRx AI - Empowering Secure Healthcare Communication.</p>
      </div>
    </div>
  `;
};

/**
 * Dispatches the prescription details to SMS, WhatsApp, and Email.
 */
const dispatchPrescriptionMessages = async (prescriptionId) => {
  const prescription = await prisma.prescription.findUnique({
    where: { id: prescriptionId },
    include: {
      patient: true,
      doctor: true,
      medicines: true
    }
  });

  if (!prescription) {
    throw new Error('Prescription not found');
  }

  const { patient, doctor, medicines } = prescription;
  const doctorName = doctor.name;
  const patientPhone = patient.phone;
  const patientEmail = patient.email;
  const patientWhatsapp = patient.whatsapp;

  const logs = [];

  // --- 1. SEND SMS (ALWAYS) ---
  const smsBody = `SmartRx AI Prescription
Dr. ${doctorName}

Medicines:
${formatMedicinesForSMS(medicines)}

${prescription.precautions && prescription.precautions.length > 0 ? `Precautions:\n${prescription.precautions.join('\n')}` : ''}`;

  try {
    const twilioSid = process.env.TWILIO_ACCOUNT_SID;
    const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

    if (twilioSid && twilioAuthToken && twilioPhone && twilioSid !== 'mock') {
      const client = twilio(twilioSid, twilioAuthToken);
      await client.messages.create({
        body: smsBody,
        from: twilioPhone,
        to: patientPhone
      });
      console.log(`[SMS Service] Sent successfully to ${patientPhone}`);
      logs.push({ channel: 'SMS', status: 'SENT', recipient: patientPhone });
    } else {
      console.log(`[SMS Service] (MOCK) Sent to ${patientPhone}:\n${smsBody}`);
      logs.push({ channel: 'SMS', status: 'SENT', recipient: patientPhone + ' (Mock)' });
    }
  } catch (error) {
    console.error('[SMS Service] Error:', error.message);
    logs.push({ channel: 'SMS', status: 'FAILED', recipient: patientPhone, errorText: error.message });
  }

  // --- 2. SEND WHATSAPP (IF CONFIGURED) ---
  const waTarget = patientWhatsapp || (patientPhone ? patientPhone : null);
  if (waTarget) {
    const waBody = `*SmartRx AI Digital Prescription*
Dr. ${doctorName}

*Medicines:*
${formatMedicinesForWhatsApp(medicines)}

${prescription.precautions && prescription.precautions.length > 0 ? `*Precautions:*\n${prescription.precautions.map(p => `• ${p}`).join('\n')}` : ''}

_Get well soon!_`;

    try {
      const twilioSid = process.env.TWILIO_ACCOUNT_SID;
      const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
      const twilioWaPhone = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886'; // Twilio Sandbox Number

      if (twilioSid && twilioAuthToken && twilioSid !== 'mock') {
        const client = twilio(twilioSid, twilioAuthToken);
        const formattedTo = waTarget.startsWith('whatsapp:') ? waTarget : `whatsapp:${waTarget}`;
        await client.messages.create({
          body: waBody,
          from: twilioWaPhone,
          to: formattedTo
        });
        console.log(`[WhatsApp Service] Sent successfully to ${formattedTo}`);
        logs.push({ channel: 'WHATSAPP', status: 'SENT', recipient: formattedTo });
      } else {
        console.log(`[WhatsApp Service] (MOCK) Sent to ${waTarget}:\n${waBody}`);
        logs.push({ channel: 'WHATSAPP', status: 'SENT', recipient: waTarget + ' (Mock)' });
      }
    } catch (error) {
      console.error('[WhatsApp Service] Error:', error.message);
      logs.push({ channel: 'WHATSAPP', status: 'FAILED', recipient: waTarget, errorText: error.message });
    }
  }

  // --- 3. SEND EMAIL (IF CONFIGURED) ---
  if (patientEmail) {
    const emailHtml = generateEmailHtml(prescription, doctorName, patient, medicines);
    try {
      const smtpHost = process.env.SMTP_HOST;
      const smtpPort = process.env.SMTP_PORT;
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;

      if (smtpHost && smtpUser && smtpPass) {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: parseInt(smtpPort) || 587,
          secure: (parseInt(smtpPort) === 465),
          auth: {
            user: smtpUser,
            pass: smtpPass
          }
        });

        await transporter.sendMail({
          from: `"SmartRx AI" <${smtpUser}>`,
          to: patientEmail,
          subject: `Prescription Summary from Dr. ${doctorName}`,
          html: emailHtml
        });

        console.log(`[Email Service] Sent successfully to ${patientEmail}`);
        logs.push({ channel: 'EMAIL', status: 'SENT', recipient: patientEmail });
      } else {
        console.log(`[Email Service] (MOCK) Sent to ${patientEmail}`);
        logs.push({ channel: 'EMAIL', status: 'SENT', recipient: patientEmail + ' (Mock)' });
      }
    } catch (error) {
      console.error('[Email Service] Error:', error.message);
      logs.push({ channel: 'EMAIL', status: 'FAILED', recipient: patientEmail, errorText: error.message });
    }
  }

  // Create message logs in database
  for (const log of logs) {
    await prisma.messageLog.create({
      data: {
        prescriptionId,
        channel: log.channel,
        status: log.status,
        recipient: log.recipient,
        errorText: log.errorText,
        sentAt: log.status === 'SENT' ? new Date() : null
      }
    });
  }

  return logs;
};

module.exports = {
  dispatchPrescriptionMessages
};
