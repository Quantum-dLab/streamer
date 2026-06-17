import { PrismaClient } from '@prisma/client';
import { hashSync } from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@streaming.local' },
    update: {},
    create: {
      email: 'demo@streaming.local',
      name: 'Demo Streamer',
      passwordHash: hashSync('demo1234', 10),
    },
  });

  await prisma.channel.upsert({
    where: { slug: 'demo' },
    update: {},
    create: {
      slug: 'demo',
      title: 'Demo Channel',
      description: 'Sample channel used for local development. Go live from /studio/demo.',
      deliveryMode: 'webrtc',
      ownerId: demoUser.id,
    },
  });

  // eslint-disable-next-line no-console
  console.log('Seed complete: demo@streaming.local / demo1234, channel "demo"');
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
