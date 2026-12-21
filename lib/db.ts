import prisma from './prisma';

/** Prisma manages the pooled MySQL connection. Kept as a compatibility
 * entry point for existing server pages and route handlers. */
export default async function dbConnect() {
  return prisma;
}
