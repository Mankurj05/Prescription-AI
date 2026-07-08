# Prescription AI

A modern prescription management system with AI-powered voice transcription, QR code patient identification, and multi-channel notifications (SMS, WhatsApp, Email).

## Tech Stack

### Backend
- **Node.js** with Express
- **PostgreSQL** with Prisma ORM
- **JWT** for authentication
- **OpenAI** for AI features (voice transcription, prescription extraction)
- **Twilio** for SMS/WhatsApp notifications
- **Nodemailer** for email notifications

### Frontend
- **React 19** with Vite
- **TailwindCSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **Lucide React** for icons

## Features

- Doctor and Patient authentication
- AI-powered voice prescription transcription
- QR code-based patient identification
- Multi-channel prescription delivery (SMS, WhatsApp, Email)
- Prescription history and management
- Dashboard with statistics
- Role-based access control

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- (Optional) OpenAI API key for AI features
- (Optional) Twilio account for SMS/WhatsApp
- (Optional) SMTP server for email

## Development Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd SmartRxAI
```

### 2. Install dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Set up environment variables

Copy the example environment file:

```bash
cd server
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Required
DATABASE_URL=postgresql://user:password@localhost:5432/prescription_ai
JWT_SECRET=your-super-secret-jwt-key-min-32-characters

# Optional
PORT=5000
NODE_ENV=development
OPENAI_API_KEY=sk-your-key
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token
TWILIO_PHONE_NUMBER=+1234567890
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-password
```

### 4. Set up the database

```bash
cd server
npx prisma generate
npx prisma db push
```

### 5. Run the application

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

The backend will run on `http://localhost:5000` and the frontend on `http://localhost:5173`.

## Production Deployment

### Backend Deployment (Render)

#### 1. Prepare for deployment

Ensure you have a PostgreSQL database. You can use:
- Render PostgreSQL (recommended)
- Neon PostgreSQL
- Supabase PostgreSQL
- Any external PostgreSQL service

#### 2. Set environment variables in Render

Go to your Render dashboard and add these environment variables:

**Required:**
```
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=<generate-a-strong-random-string>
NODE_ENV=production
```

**Optional (for AI features):**
```
OPENAI_API_KEY=sk-your-openai-api-key
```

**Optional (for SMS/WhatsApp):**
```
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
```

**Optional (for Email):**
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

**Optional (CORS):**
```
ALLOWED_ORIGINS=https://your-frontend-domain.com
```

#### 3. Deploy to Render

1. Create a new **Web Service** in Render
2. Connect your GitHub repository
3. Set the following:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node
4. Click **Deploy Web Service**

#### 4. Run database migrations

After deployment, you'll need to set up the database schema. You can do this by:

1. SSH into your Render service (if needed) or use the Render shell
2. Run: `npx prisma db push`

Or set up a build script that includes migrations.

### Frontend Deployment (Vercel)

#### 1. Prepare for deployment

Make sure your backend API URL is accessible. You'll need to set the API URL as an environment variable.

#### 2. Deploy to Vercel

1. Create a new project in Vercel
2. Import your GitHub repository
3. Set the following:
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variable:
   - **VITE_API_URL:** Your Render backend URL (e.g., `https://your-app.onrender.com/api`)
5. Click **Deploy**

#### 3. Update CORS settings

After deploying the frontend, update the `ALLOWED_ORIGINS` environment variable in Render to include your Vercel domain:

```
ALLOWED_ORIGINS=https://your-app.vercel.app
```

## Environment Variables Reference

### Backend (Render) Variables

#### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` |
| `JWT_SECRET` | JWT signing secret (min 32 chars) | `random-secret-key-32-chars-long` |

#### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `ALLOWED_ORIGINS` | CORS allowed origins (comma-separated) | `http://localhost:5173` |
| `OPENAI_API_KEY` | OpenAI API key for AI features | - |
| `TWILIO_ACCOUNT_SID` | Twilio account SID | - |
| `TWILIO_AUTH_TOKEN` | Twilio auth token | - |
| `TWILIO_PHONE_NUMBER` | Twilio phone number | - |
| `TWILIO_WHATSAPP_NUMBER` | Twilio WhatsApp number | `whatsapp:+14155238886` |
| `SMTP_HOST` | SMTP server host | - |
| `SMTP_PORT` | SMTP server port | - |
| `SMTP_USER` | SMTP username | - |
| `SMTP_PASS` | SMTP password | - |

### Frontend (Vercel) Variables

#### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `https://your-app.onrender.com/api` |

## Security Features

- **Environment variable validation** at startup
- **Helmet.js** for security headers
- **CORS** with configurable allowed origins
- **Rate limiting** (stricter for auth endpoints)
- **Request timeout** (30 seconds)
- **File upload validation** (audio files only, 10MB max)
- **Input sanitization** to prevent XSS
- **JWT authentication** with role-based access control
- **Graceful shutdown** handling

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Patients
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get patient by ID
- `PUT /api/patients/:id` - Update patient

### Prescriptions
- `POST /api/prescriptions` - Create prescription
- `POST /api/prescriptions/:id/voice` - Upload voice prescription
- `PUT /api/prescriptions/:id` - Update prescription
- `POST /api/prescriptions/:id/approve` - Approve prescription
- `GET /api/prescriptions` - Get prescriptions
- `GET /api/prescriptions/:id` - Get prescription by ID
- `GET /api/prescriptions/stats` - Get dashboard stats (Doctor only)

### Health
- `GET /api/health` - Health check endpoint

## Troubleshooting

### Database connection issues
- Ensure `DATABASE_URL` is correct
- Check if PostgreSQL server is running
- Verify network connectivity

### CORS errors
- Ensure `ALLOWED_ORIGINS` includes your frontend domain
- Check if the frontend URL is correct (no trailing slashes)

### JWT errors
- Ensure `JWT_SECRET` is set and is at least 32 characters
- Check if the token is expired (default: 7 days)

### File upload issues
- Ensure file is under 10MB
- Check if file is an audio format (MP3, WAV, WEBM, OGG, M4A)

## License

ISC
