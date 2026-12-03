import api from '@/api/api';

export async function login(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  return data.data.user;
}

export async function getSession() {
  try {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  } catch (error) {
    if (error.status === 401) {
      return null;
    }

    throw error;
  }
}

export async function logout() {
  await api.post('/auth/logout');
}

export async function register(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data.data.user;
}

export async function updateProfile(changes) {
  const { firstName, lastName, phone } = changes;

  const { data } = await api.patch('/auth/me', {
    firstName,
    lastName,
    phone,
  });

  return data.data.user;
}

export async function changePassword({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  await api.patch('/auth/me/password', {
    currentPassword,
    newPassword,
    confirmPassword,
  });
}
