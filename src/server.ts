/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-unused-vars */
/* eslint-disable no-console */
import app from './app';
import config from './app/config';
import mongoose from 'mongoose';
import { Server } from 'http';
import { startCronJobs } from './app/cron/nodeCron';
import { User } from './app/modules/User/user.model';

let server: Server;
const port = config.port;

// ✅ Default admin seed — server start হলে check করবে, না থাকলে create করবে
const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });

    if (!adminExists) {
      const adminEmail = config.admin_email || 'admin@krishokarea.com';
      const adminPassword = config.admin_password || 'admin123456';

      await User.create({
        name: 'Super Admin',
        username: 'superadmin',
        email: adminEmail,
        phone: '01700000000',
        address: 'Bangladesh',
        password: adminPassword,
        state: 'Dhaka',
        role: 'admin',
        isProtected: true,
      });

      console.log(`[Seed] ✅ Default admin created — email: ${adminEmail}`);
    } else {
      // ✅ Existing admin কে ও isProtected: true করে দাও (migration safety)
      if (!adminExists.isProtected) {
        await User.findByIdAndUpdate(adminExists._id, { isProtected: true });
        console.log('[Seed] ✅ Existing admin marked as protected');
      }
      console.log('[Seed] Admin already exists, skipping seed');
    }
  } catch (error) {
    console.error('[Seed] ❌ Error seeding admin:', error);
  }
};

async function main() {
  try {
    await mongoose.connect(config.db_url as string);
    console.log('MongoDB connected');

    // ✅ Seed admin after DB connection is ready
    await seedAdmin();

    server = app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });

    // ✅ Start cron after DB connection is ready
    startCronJobs();
  } catch (err) {
    console.log(err);
  }
}

main();

// Handle unhandled promise rejections
process.on('unhandledRejection', () => {
  console.log(`😈🙉 unhandledRejection detected. Shutting down...`);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  }
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', () => {
  console.log(`😈🙉 uncaughtException detected. Shutting down...`);
  process.exit(1);
});
