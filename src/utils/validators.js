const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

const validateRole = (role) => {
  const allowedRoles = ['SUPER_ADMIN', 'ADMIN', 'EMPLOYEE', 'SUPERVISOR'];
  return allowedRoles.includes(role);
};

export const validateCreateUserInput = (data) => {
  const { name, mobile, email, password, role } = data;

  if (!name || name.trim().length < 2) {
    throw new Error('Valid name is required.');
  }

  if (!mobile || !/^\d{10}$/.test(mobile)) {
    throw new Error('Valid 10 digit mobile number required.');
  }

  if (!email || !validateEmail(email)) {
    throw new Error('Valid email is required.');
  }

  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  if (!role || !validateRole(role)) {
    throw new Error('Invalid role.');
  }
};
