import express from 'express';
import dotenv from 'dotenv';
import db from './models/index.js';
import breakdownRoutes from './routes/breakdownRoutes.js';
import userRoutes from './routes/userRoutes.js';
import issueTypeRoutes from './routes/issueTypeRoutes.js';
import serviceProviderRoutes from './routes/serviceProvider.js';
import adminRoutes from './routes/adminRoutes.js';

dotenv.config();

const app = express();
app.use(express.json());

app.use('/api/breakdowns', breakdownRoutes);
app.use('/api/users', userRoutes);
app.use('/api/issue-types', issueTypeRoutes);
app.use('/api/service-provider', serviceProviderRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => res.send('Vehicle Breakdown API'));

async function insertDefaultIssueTypes() {
  const defaults = [
    { name: 'Battery Problem', amount: 300 },
    { name: 'Flat Tyre', amount: 200 },
    { name: 'Engine Overheating', amount: 500 },
    { name: 'Brake Failure', amount: 400 },
    { name: 'Fuel Leakage', amount: 450 },
    { name: 'Clutch Problem', amount: 350 },
    { name: 'Radiator Leak', amount: 380 },
    { name: 'Suspension Damage', amount: 420 },
    { name: 'Electrical Failure', amount: 310 },
    { name: 'Starter Motor Issue', amount: 390 },
    { name: 'Alternator Failure', amount: 370 },
    { name: 'Spark Plug Fault', amount: 220 },
    { name: 'Gearbox Malfunction', amount: 600 },
    { name: 'Steering Problem', amount: 410 },
    { name: 'Dead Battery', amount: 320 },
    { name: 'Headlight Not Working', amount: 180 },
    { name: 'Air Conditioner Failure', amount: 360 },
    { name: 'Horn Not Working', amount: 150 },
    { name: 'Oil Leak', amount: 300 },
    { name: 'Exhaust Smoke', amount: 280 },
    { name: 'Power Window Issue', amount: 250 },
    { name: 'Coolant Leak', amount: 270 },
    { name: 'Timing Belt Broken', amount: 550 },
    { name: 'Fan Belt Issue', amount: 240 },
    { name: 'Wiper Not Working', amount: 130 },
    { name: 'Low Engine Oil', amount: 210 },
    { name: 'Fuel Pump Issue', amount: 400 },
    { name: 'Transmission Slipping', amount: 650 },
    { name: 'Wheel Alignment', amount: 220 },
    { name: 'Noise in Engine', amount: 330 },
  ];

  for (const issue of defaults) {
    await db.IssueType.findOrCreate({
      where: { name: issue.name },
      defaults: { amount: issue.amount },
    });
  }
}


const insertDefaultUsers = async () => {
  const defaultUsers = [
    {
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@gmail.com',
      phone: '9000000001',
      password: 'admin123',
      role: 'ADMIN',
    },
    {
      firstName: 'Mechanic',
      lastName: 'One',
      email: 'mech@gmail.com',
      phone: '9000000002',
      password: 'mech123',
      role: 'SERVICE_PROVIDER',
      available: true,
      lat: 13.0827,
      lng: 80.2707,
      companyName: 'MechWorks',
    },
    {
      firstName: 'Regular',
      lastName: 'User',
      email: 'user@gmail.com',
      phone: '9000000004',
      password: 'user123',
      role: 'USER',
    }
  ];

  for (const userData of defaultUsers) {
    await db.User.findOrCreate({
      where: { email: userData.email },
      defaults: userData,
    });
  }

  console.log('✅ Default users inserted (if not already present)');
};

const PORT = process.env.PORT || 5000;

db.sequelize.authenticate()
  .then(() => {
    console.log('✅ DB connected');
    return db.sequelize.sync({ alter: true });
  })
  .then(async () => {
    console.log('✅ Models synced');
    await insertDefaultUsers();
    await insertDefaultIssueTypes();
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to connect to DB:', err);
  });

export default app;
