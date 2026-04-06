import { prisma } from "./database.js";

export async function findOrCreateByGoogleSub(
  googleSub: string,
  email: string,
  name: string,
  picture: string
) {
  const existing = await prisma.user.findUnique({
    where: { googleSub },
  });

  if (!existing) {
    return prisma.user.create({
      data: { googleSub, email, name, picture },
    });
  }

  // Update profile data if changed
  if (
    existing.email !== email ||
    existing.name !== name ||
    existing.picture !== picture
  ) {
    return prisma.user.update({
      where: { id: existing.id },
      data: { email, name, picture },
    });
  }

  return existing;
}

export async function findById(id: string) {
  return prisma.user.findUnique({ where: { id } });
}
