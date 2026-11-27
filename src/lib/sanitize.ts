export const SAFE_USER_SELECT = {
  id: true,
  role: true,
  firstName: true,
  lastName: true,
  fullName: true,
  email: true,
  phone: true,
  country: true,
  avatarUrl: true,
  avatarColor: true,
  hearAboutUs: true,
  preferredLang: true,
  createdAt: true,
} as const;

export function stripPasswordHash<T extends { passwordHash?: string | null }>(
  user: T
): Omit<T, "passwordHash"> {
  const safeUser = { ...user };
  delete safeUser.passwordHash;
  return safeUser;
}
