import { db } from './src/lib/db';
async function main() {
  try {
    const user = await db.user.findUnique({ where: { email: 'test@example.com' } });
    console.log('User:', user);
  } catch (e) {
    console.error('Error:', e);
  }
}
main();
