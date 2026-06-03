const mockUsers = new Map();

function addMockUser(id, name, email, role, instituteName = '') {
  mockUsers.set(email, { id, name, email, role, instituteName, password: 'hashed_mock' }); // Mock hashed
}

function findMockUserByEmail(email) {
  return mockUsers.get(email);
}

function mockEmailToId(email) {
  const user = findMockUserByEmail(email);
  return user ? user.id : null;
}

module.exports = { addMockUser, findMockUserByEmail, mockEmailToId };

