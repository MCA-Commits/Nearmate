const { connectDb } = require('../../config/db');
const env = require('../../config/env');
const User = require('./models/User.model');
const Provider = require('./models/Provider.model');
const Category = require('./models/Category.model');
const Booking = require('./models/Booking.model');
const Complaint = require('./models/Complaint.model');
const SearchLog = require('./models/SearchLog.model');

const INITIAL_CATEGORIES = [
  {
    name: 'Vehicle Services',
    icon: 'vehicle',
    description: 'On-demand bike and car repair, puncture service, and towing.',
    services: ['Bike mechanic', 'Car mechanic', 'Puncture repair', 'Towing'],
  },
  {
    name: 'Plumbing',
    icon: 'plumbing',
    description: 'Pipe, tap, and water tank services for homes and shops.',
    services: ['Pipe repair', 'Tap repair', 'Water tank cleaning'],
  },
  {
    name: 'Electrical',
    icon: 'electrical',
    description: 'Household wiring, fans, and switchboard repairs.',
    services: ['Wiring', 'Fan repair', 'Switchboard repair'],
  },
  {
    name: 'Home Appliances',
    icon: 'appliances',
    description: 'Repair for AC, refrigerator, washing machine, and TV.',
    services: ['AC repair', 'Refrigerator repair', 'Washing machine repair', 'TV repair'],
  },
  {
    name: 'Construction',
    icon: 'construction',
    description: 'Carpenters, painters, masons, and welders for local jobs.',
    services: ['Carpenter', 'Painter', 'Mason', 'Welder'],
  },
  {
    name: 'Home Services',
    icon: 'home',
    description: 'Cleaning, laundry, gardening, and pest control.',
    services: ['Cleaning', 'Laundry', 'Gardening', 'Pest control'],
  },
  {
    name: 'Essential Services',
    icon: 'essential',
    description: 'Nearby pharmacy, clinic, and ambulance contacts.',
    services: ['Pharmacy', 'Clinics', 'Ambulance contacts'],
  },
  {
    name: 'Other Services',
    icon: 'other',
    description: 'Courier, movers, and internet technicians.',
    services: ['Courier', 'Movers', 'Internet technicians'],
  },
];

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

async function seed() {
  if (process.env.ALLOW_ADMIN_SEED_RESET !== 'true') {
    throw new Error(
      'Seed reset is disabled. Set ALLOW_ADMIN_SEED_RESET=true only when you intentionally want to delete existing admin demo collections.'
    );
  }
  await connectDb();

  await Promise.all([
    User.deleteMany({}),
    Provider.deleteMany({}),
    Category.deleteMany({}),
    Booking.deleteMany({}),
    Complaint.deleteMany({}),
    SearchLog.deleteMany({}),
  ]);

  const passwordHash = await User.hashPassword(env.adminPassword);
  const customerPassword = await User.hashPassword('Customer@123');
  const providerPassword = await User.hashPassword('Provider@123');

  const admin = await User.create({
    name: 'Platform Admin',
    email: env.adminEmail,
    phone: '9000000001',
    passwordHash,
    role: 'admin',
    city: 'Coimbatore',
  });

  const customers = await User.insertMany([
    { name: 'Arun Kumar', email: 'arun@example.com', phone: '9876500001', passwordHash: customerPassword, role: 'customer', city: 'Coimbatore', createdAt: daysAgo(18) },
    { name: 'Priya Sharma', email: 'priya@example.com', phone: '9876500002', passwordHash: customerPassword, role: 'customer', city: 'Erode', createdAt: daysAgo(12) },
    { name: 'Karthik R', email: 'karthik@example.com', phone: '9876500003', passwordHash: customerPassword, role: 'customer', city: 'Salem', createdAt: daysAgo(8) },
    { name: 'Meena Devi', email: 'meena@example.com', phone: '9876500004', passwordHash: customerPassword, role: 'customer', status: 'blocked', city: 'Tiruppur', createdAt: daysAgo(4) },
    { name: 'Vignesh S', email: 'vignesh@example.com', phone: '9876500005', passwordHash: customerPassword, role: 'customer', city: 'Coimbatore', createdAt: daysAgo(2) },
  ]);

  const providerUsers = await User.insertMany([
    { name: 'Suresh Mechanic', email: 'suresh.auto@example.com', phone: '9843100001', passwordHash: providerPassword, role: 'provider', city: 'Coimbatore', createdAt: daysAgo(20) },
    { name: 'Lakshmi Plumbing', email: 'lakshmi.pipe@example.com', phone: '9843100002', passwordHash: providerPassword, role: 'provider', city: 'Erode', createdAt: daysAgo(14) },
    { name: 'Ravi Electricals', email: 'ravi.wires@example.com', phone: '9843100003', passwordHash: providerPassword, role: 'provider', city: 'Salem', createdAt: daysAgo(9) },
    { name: 'CoolAir Services', email: 'coolair@example.com', phone: '9843100004', passwordHash: providerPassword, role: 'provider', city: 'Coimbatore', createdAt: daysAgo(6) },
    { name: 'FastFix Network', email: 'fastfix@example.com', phone: '9843100005', passwordHash: providerPassword, role: 'provider', city: 'Tiruppur', createdAt: daysAgo(1) },
  ]);

  const categories = await Category.insertMany(INITIAL_CATEGORIES);
  const byName = Object.fromEntries(categories.map((item) => [item.name, item]));

  const providers = await Provider.insertMany([
    {
      user: providerUsers[0]._id,
      businessName: 'Suresh Bike Care',
      providerType: 'individual',
      contactNumber: '9843100001',
      whatsappNumber: '9843100001',
      address: 'Gandhipuram, Coimbatore',
      city: 'Coimbatore',
      experienceYears: 8,
      categories: [byName['Vehicle Services']._id],
      documents: [
        { name: 'Aadhaar Card', type: 'identity', url: 'https://example.com/docs/suresh-aadhaar.pdf', verified: true },
        { name: 'Work License', type: 'business', url: 'https://example.com/docs/suresh-license.pdf', verified: true },
      ],
      verificationStatus: 'approved',
      rating: 4.7,
      completedJobs: 42,
      lastActiveAt: daysAgo(0),
    },
    {
      user: providerUsers[1]._id,
      businessName: 'Lakshmi Plumbing Works',
      providerType: 'business',
      contactNumber: '9843100002',
      whatsappNumber: '9843100002',
      address: 'Perundurai Road, Erode',
      city: 'Erode',
      experienceYears: 11,
      categories: [byName.Plumbing._id],
      documents: [
        { name: 'GST Certificate', type: 'business', url: 'https://example.com/docs/lakshmi-gst.pdf', verified: false },
        { name: 'Owner ID', type: 'identity', url: 'https://example.com/docs/lakshmi-id.pdf', verified: true },
      ],
      verificationStatus: 'pending',
      rating: 4.4,
      completedJobs: 18,
      lastActiveAt: daysAgo(1),
    },
    {
      user: providerUsers[2]._id,
      businessName: 'Ravi Electricals',
      providerType: 'individual',
      contactNumber: '9843100003',
      whatsappNumber: '9843100003',
      address: 'Hasthampatti, Salem',
      city: 'Salem',
      experienceYears: 6,
      categories: [byName.Electrical._id],
      documents: [
        { name: 'Aadhaar Card', type: 'identity', url: 'https://example.com/docs/ravi-aadhaar.pdf', verified: false },
      ],
      verificationStatus: 'pending',
      rating: 4.1,
      completedJobs: 9,
      lastActiveAt: daysAgo(3),
    },
    {
      user: providerUsers[3]._id,
      businessName: 'CoolAir AC Experts',
      providerType: 'business',
      contactNumber: '9843100004',
      whatsappNumber: '9843100004',
      address: 'RS Puram, Coimbatore',
      city: 'Coimbatore',
      experienceYears: 9,
      categories: [byName['Home Appliances']._id],
      documents: [
        { name: 'Business License', type: 'business', url: 'https://example.com/docs/coolair-license.pdf', verified: false },
      ],
      verificationStatus: 'rejected',
      rejectionReason: 'Business license image was unreadable. Please re-upload a clear copy.',
      rating: 3.8,
      completedJobs: 5,
      lastActiveAt: daysAgo(5),
    },
    {
      user: providerUsers[4]._id,
      businessName: 'FastFix Internet',
      providerType: 'individual',
      contactNumber: '9843100005',
      whatsappNumber: '9843100005',
      address: 'Kangayam Road, Tiruppur',
      city: 'Tiruppur',
      experienceYears: 4,
      categories: [byName['Other Services']._id],
      documents: [
        { name: 'Aadhaar Card', type: 'identity', url: 'https://example.com/docs/fastfix-aadhaar.pdf', verified: true },
      ],
      verificationStatus: 'suspended',
      rejectionReason: 'Multiple customer reports of fake service completion.',
      rating: 2.4,
      completedJobs: 3,
      lastActiveAt: daysAgo(7),
    },
  ]);

  const bookings = await Booking.insertMany([
    {
      referenceId: 'NM-10021',
      customer: customers[0]._id,
      provider: providers[0]._id,
      category: byName['Vehicle Services']._id,
      serviceName: 'Bike mechanic',
      problemDescription: 'Engine not starting near railway station.',
      status: 'completed',
      city: 'Coimbatore',
      locality: 'Gandhipuram',
      scheduledAt: daysAgo(10),
      createdAt: daysAgo(10),
    },
    {
      referenceId: 'NM-10022',
      customer: customers[1]._id,
      provider: providers[1]._id,
      category: byName.Plumbing._id,
      serviceName: 'Pipe repair',
      problemDescription: 'Kitchen pipe leakage.',
      status: 'pending',
      city: 'Erode',
      locality: 'Brough Road',
      scheduledAt: daysAgo(0),
      createdAt: daysAgo(1),
    },
    {
      referenceId: 'NM-10023',
      customer: customers[2]._id,
      provider: providers[2]._id,
      category: byName.Electrical._id,
      serviceName: 'Switchboard repair',
      problemDescription: 'Sparking switchboard.',
      status: 'in_progress',
      isEmergency: true,
      city: 'Salem',
      locality: 'Fairlands',
      createdAt: daysAgo(0),
    },
    {
      referenceId: 'NM-10024',
      customer: customers[4]._id,
      provider: providers[0]._id,
      category: byName['Vehicle Services']._id,
      serviceName: 'Puncture repair',
      problemDescription: 'Rear tyre puncture on highway.',
      status: 'on_the_way',
      isEmergency: true,
      city: 'Coimbatore',
      locality: 'Avinashi Road',
      createdAt: daysAgo(0),
    },
    {
      referenceId: 'NM-10025',
      customer: customers[0]._id,
      provider: providers[3]._id,
      category: byName['Home Appliances']._id,
      serviceName: 'AC repair',
      problemDescription: 'AC not cooling.',
      status: 'cancelled',
      city: 'Coimbatore',
      locality: 'RS Puram',
      createdAt: daysAgo(6),
    },
    {
      referenceId: 'NM-10026',
      customer: customers[1]._id,
      provider: providers[4]._id,
      category: byName['Other Services']._id,
      serviceName: 'Internet technicians',
      problemDescription: 'Fiber connection down for two days.',
      status: 'completed',
      hasDispute: true,
      disputeNote: 'Provider marked completed but internet is still down.',
      city: 'Tiruppur',
      locality: 'Kangayam Road',
      createdAt: daysAgo(3),
    },
    {
      referenceId: 'NM-10027',
      customer: customers[2]._id,
      provider: providers[1]._id,
      category: byName.Plumbing._id,
      serviceName: 'Water tank cleaning',
      problemDescription: 'Overhead tank not cleaned for a year.',
      status: 'confirmed',
      city: 'Erode',
      locality: 'Surampatti',
      createdAt: daysAgo(2),
    },
  ]);

  await Complaint.insertMany([
    {
      customer: customers[1]._id,
      provider: providers[4]._id,
      booking: bookings[5]._id,
      subject: 'Service marked complete without fixing issue',
      description: 'The internet technician left after 10 minutes and the connection is still down.',
      status: 'open',
      history: [{ action: 'opened', note: 'Complaint submitted by customer.' }],
      createdAt: daysAgo(2),
    },
    {
      customer: customers[0]._id,
      provider: providers[3]._id,
      booking: bookings[4]._id,
      subject: 'Overcharging for AC visit',
      description: 'Inspection fee was collected even after the booking was cancelled.',
      status: 'investigating',
      history: [
        { action: 'opened', note: 'Complaint submitted by customer.', createdAt: daysAgo(5) },
        { action: 'investigating', note: 'Contacted provider for invoice copy.', admin: admin._id, createdAt: daysAgo(4) },
      ],
      createdAt: daysAgo(5),
    },
  ]);

  const searchQueries = [
    { query: 'bike mechanic', categoryName: 'Vehicle Services', city: 'Coimbatore' },
    { query: 'plumber near me', categoryName: 'Plumbing', city: 'Erode' },
    { query: 'ac repair', categoryName: 'Home Appliances', city: 'Coimbatore' },
    { query: 'electrician', categoryName: 'Electrical', city: 'Salem' },
    { query: 'towing', categoryName: 'Vehicle Services', city: 'Coimbatore' },
    { query: 'ambulance', categoryName: 'Essential Services', city: 'Tiruppur' },
  ];
  const searchLogs = [];
  searchQueries.forEach((item, index) => {
    const repeats = 12 - index * 2;
    for (let i = 0; i < repeats; i += 1) {
      searchLogs.push({ ...item, createdAt: daysAgo(i % 12) });
    }
  });
  await SearchLog.insertMany(searchLogs);

  console.log('NearMate admin seed complete.');
  console.log(`Admin login: ${env.adminEmail} / ${env.adminPassword}`);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
