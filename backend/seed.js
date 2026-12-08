require('dotenv').config();
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Sharma',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Nair',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Verma',
    specialization: 'Orthopedics',
    consultationFee: 1000,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Kulkarni',
    specialization: 'Pediatrics',
    consultationFee: 500,
    isAvailable: false,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Doctor.deleteMany({});
    const insertedDoctors = await Doctor.insertMany(SEED_DOCTORS);
    console.log(`Seeded ${insertedDoctors.length} doctors (including unavailable doctor).`);

    // Ensure a demo doctor user exists for DoctorPanel and doctor-only endpoint verification
    const existingDoctorUser = await User.findOne({ email: 'doctor@medislot.com' });
    if (!existingDoctorUser) {
      const doctorPasswordHash = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Aarav Sharma',
        email: 'doctor@medislot.com',
        password: doctorPasswordHash,
        phone: '9876543210',
        role: 'doctor',
      });
      console.log('Seeded demo doctor user: doctor@medislot.com / Doctor@123');
    }

    // Ensure a demo patient user exists for quick verification
    const existingPatientUser = await User.findOne({ email: 'patient@medislot.com' });
    if (!existingPatientUser) {
      const patientPasswordHash = await bcrypt.hash('Patient@123', 10);
      await User.create({
        name: 'Aanya Patel',
        email: 'patient@medislot.com',
        password: patientPasswordHash,
        phone: '9123456780',
        role: 'patient',
      });
      console.log('Seeded demo patient user: patient@medislot.com / Patient@123');
    }

    await mongoose.connection.close();
    console.log('Database seeding completed.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err.message);
    process.exit(1);
  }
};

seedDatabase();
