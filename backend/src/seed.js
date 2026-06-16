const { sequelize, User, School } = require('./models');

async function seed() {
  await sequelize.sync();

  // Create sample schools
  const schools = await School.bulkCreate([
    { name: 'SK Taman Melati', state: 'Kuala Lumpur', city: 'Setapak' },
    { name: 'SJK(C) Chung Hwa', state: 'Penang', city: 'George Town' },
    { name: 'SJK(T) Kajang', state: 'Selangor', city: 'Kajang' },
  ], { ignoreDuplicates: true });

  // Create super admin (model hook hashes passwordHash automatically)
  await User.findOrCreate({
    where: { email: 'admin@library.com' },
    defaults: {
      email: 'admin@library.com',
      passwordHash: 'admin123',
      name: 'Super Admin',
      role: 'super_admin',
      status: 'active'
    }
  });

  // Create school admin
  await User.findOrCreate({
    where: { email: 'school@library.com' },
    defaults: {
      email: 'school@library.com',
      passwordHash: 'school123',
      name: 'School Admin',
      role: 'school_admin',
      schoolId: schools[0].id,
      status: 'active'
    }
  });

  // Create sample student
  await User.findOrCreate({
    where: { email: 'student@library.com' },
    defaults: {
      email: 'student@library.com',
      passwordHash: 'student123',
      name: 'Ali Bin Ahmad',
      role: 'student',
      schoolId: schools[0].id,
      icNumber: '050101-01-1234',
      status: 'active'
    }
  });

  console.log('Seed data created successfully!');
  console.log('');
  console.log('Test accounts:');
  console.log('  Super Admin:   admin@library.com   / admin123');
  console.log('  School Admin:  school@library.com  / school123');
  console.log('  Student:       student@library.com / student123');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
