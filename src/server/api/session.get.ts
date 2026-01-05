import { roles } from '#shared/utils/permissions';

export default defineEventHandler(async (event) => {
  if (WG_ENV.DISABLE_AUTHENTICATION) {
    const users = await Database.users.getAll();
    const admin = users.find((u) => u.role === roles.ADMIN);
    if (admin) {
      return {
        id: admin.id,
        role: admin.role,
        username: admin.username,
        name: admin.name,
        email: admin.email,
        totpVerified: admin.totpVerified,
      };
    }
  }

  const session = await useWGSession(event);

  if (!session.data.userId) {
    // not logged in
    return null;
  }

  const user = await Database.users.get(session.data.userId);
  if (!user) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not found in Database',
    });
  }

  return {
    id: user.id,
    role: user.role,
    username: user.username,
    name: user.name,
    email: user.email,
    totpVerified: user.totpVerified,
  };
});
