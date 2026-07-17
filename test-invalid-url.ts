import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

async function run() {
  try {
    const adapter = new PrismaBetterSqlite3({ url: 'undefined' });
    const prisma = new PrismaClient({ adapter });
    await prisma.user.findUnique({ where: { email: 'a' } });
    console.log('success');
  } catch(e) {
    console.error(e);
  }
}
run();
