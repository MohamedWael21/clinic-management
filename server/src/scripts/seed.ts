import { hash } from 'argon2';
import { environment } from '../config/environment.js';
import { db } from '../prisma/db.js';

async function seed(): Promise<void> {
  const doctor = await db.orm.public.User.select('id').first();

  if (!doctor) {
    const username = environment.INITIAL_DOCTOR_USERNAME;
    const password = environment.INITIAL_DOCTOR_PASSWORD;

    if (!username || !password) {
      throw new Error(
        'Set INITIAL_DOCTOR_USERNAME and INITIAL_DOCTOR_PASSWORD before seeding an empty users table.',
      );
    }

    await db.orm.public.User.create({
      username,
      passwordHash: await hash(password),
      fullName: environment.INITIAL_DOCTOR_FULL_NAME,
      role: 'doctor',
    });
  }

  const consultation = await db.orm.public.Service.where({
    name: 'Consultation',
  })
    .select('id')
    .first();

  if (!consultation) {
    await db.orm.public.Service.create({
      name: 'Consultation',
      defaultPrice: '0',
      isActive: true,
    });
  }
}

try {
  await seed();
  console.log('Seeding completed successfully.');
} finally {
  await db.close();
}
