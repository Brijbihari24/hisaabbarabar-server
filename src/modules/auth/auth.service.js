import bcrypt from 'bcryptjs';
import { prisma } from '../../config/prisma.js';
import { AppError } from '../../utils/AppError.js';

const SALT_ROUNDS = 12;
const publicUser = { id: true, name: true, email: true, createdAt: true };

export async function registerUser({ name, email, password }) {
  const existingEmail = await prisma.user.findUnique({ where: { email } });

  if (existingEmail) {
    throw new AppError(409, 'Email already registered', 'EMAIL_TAKEN');
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    return await prisma.user.create({
      data: { name, email, hashedPassword },
      select: publicUser,
    });
  } catch (error) {
    console.log('error ->', error);

    if (error.code == 'P2002') {
      throw new AppError(409, 'Email already registered', 'EMAIL_TAKEN');
    }
    throw error;
  }
}
