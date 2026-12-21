import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

/**
 * Creates the first owner account from server-only environment variables.
 * This is safe to call on every login: once an admin exists, it is a no-op.
 */
export async function ensureBootstrapOwner() {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD;
  const name = process.env.OWNER_NAME?.trim() || 'SeedhaTech Owner';

  if (!email || !password) return;
  if (password.length < 12) {
    throw new Error('OWNER_PASSWORD must be at least 12 characters.');
  }

  const existingOwner = await prisma.user.findFirst({ where: { role: 'admin' }, select: { id: true } });
  if (existingOwner) return;

  const existingAccount = await prisma.user.findUnique({ where: { email }, select: { id: true, role: true } });
  if (existingAccount) {
    if (existingAccount.role === 'admin') return;
    throw new Error('OWNER_EMAIL is already used by a non-owner account. Set OWNER_EMAIL to a new email.');
  }

  try {
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: 'admin',
        isVerified: true,
      },
    });
    console.info('SeedhaTech first owner account created from server configuration.');
  } catch (error) {
    // Concurrent first requests may race on the unique email. Treat the second
    // successful creation as complete while surfacing other database failures.
    const owner = await prisma.user.findFirst({ where: { role: 'admin' }, select: { id: true } });
    if (!owner) throw error;
  }
}
