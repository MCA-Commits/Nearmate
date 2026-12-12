const env = require('./config/env');
const { connectDb } = require('./config/db');
const app = require('./app');
const User = require('./modules/admin/models/User.model');
const Category = require('./modules/admin/models/Category.model');

const INITIAL_CATEGORIES = [
  ['Vehicle Services', 'vehicle', 'On-demand bike and car repair, puncture service, and towing.', ['Bike mechanic', 'Car mechanic', 'Puncture repair', 'Towing']],
  ['Plumbing', 'plumbing', 'Pipe, tap, and water tank services for homes and shops.', ['Pipe repair', 'Tap repair', 'Water tank cleaning']],
  ['Electrical', 'electrical', 'Household wiring, fans, and switchboard repairs.', ['Wiring', 'Fan repair', 'Switchboard repair']],
  ['Home Appliances', 'appliances', 'Repair for AC, refrigerator, washing machine, and TV.', ['AC repair', 'Refrigerator repair', 'Washing machine repair', 'TV repair']],
  ['Construction', 'construction', 'Carpenters, painters, masons, and welders for local jobs.', ['Carpenter', 'Painter', 'Mason', 'Welder']],
  ['Home Services', 'home', 'Cleaning, laundry, gardening, and pest control.', ['Cleaning', 'Laundry', 'Gardening', 'Pest control']],
  ['Essential Services', 'essential', 'Nearby pharmacy, clinic, and ambulance contacts.', ['Pharmacy', 'Clinics', 'Ambulance contacts']],
  ['Other Services', 'other', 'Courier, movers, and internet technicians.', ['Courier', 'Movers', 'Internet technicians']],
];

async function ensurePlatformData() {
  let admin = await User.findOne({ email: env.adminEmail.toLowerCase() });
  if (!admin) {
    const passwordHash = await User.hashPassword(env.adminPassword);
    admin = await User.create({
      name: 'Platform Admin',
      email: env.adminEmail,
      passwordHash,
      role: 'admin',
      status: 'active',
    });
  }

  await Promise.all(INITIAL_CATEGORIES.map(([name, icon, description, services]) =>
    Category.updateOne(
      { name },
      { $setOnInsert: { name, icon, description, services, isActive: true } },
      { upsert: true }
    )
  ));

  console.log(`Administrator ready: ${admin.email}`);
}

async function start() {
  await connectDb();
  await ensurePlatformData();
  app.listen(env.port, () => {
    console.log(`NearMate API running on http://localhost:${env.port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
