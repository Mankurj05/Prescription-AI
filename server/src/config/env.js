/**
 * Environment variable validation
 * Ensures all required environment variables are set before starting the server
 */

const requiredEnvVars = {
  DATABASE_URL: 'PostgreSQL connection string',
  JWT_SECRET: 'JWT signing secret key'
};

const optionalEnvVars = {
  PORT: 'Server port (default: 5000)',
  NODE_ENV: 'Environment (development/production)',
  OPENAI_API_KEY: 'OpenAI API key for AI features',
  TWILIO_ACCOUNT_SID: 'Twilio account SID for SMS',
  TWILIO_AUTH_TOKEN: 'Twilio auth token for SMS',
  TWILIO_PHONE_NUMBER: 'Twilio phone number for SMS',
  TWILIO_WHATSAPP_NUMBER: 'Twilio WhatsApp number',
  SMTP_HOST: 'SMTP server host for email',
  SMTP_PORT: 'SMTP server port',
  SMTP_USER: 'SMTP username',
  SMTP_PASS: 'SMTP password'
};

const validateEnv = () => {
  const missing = [];
  
  for (const [key, description] of Object.entries(requiredEnvVars)) {
    if (!process.env[key]) {
      missing.push({ key, description });
    }
  }

  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(({ key, description }) => {
      console.error(`   - ${key}: ${description}`);
    });
    console.error('\nPlease set these environment variables before starting the server.');
    process.exit(1);
  }

  console.log('✓ All required environment variables are set');
  
  // Log optional variables that are set
  const setOptional = [];
  for (const [key] of Object.entries(optionalEnvVars)) {
    if (process.env[key]) {
      setOptional.push(key);
    }
  }
  
  if (setOptional.length > 0) {
    console.log(`✓ Optional features enabled: ${setOptional.join(', ')}`);
  }
};

module.exports = { validateEnv, requiredEnvVars, optionalEnvVars };
