const COURSES = ['Manual Testing', 'Automation Testing'];
const STATUSES = ['NEW', 'CONTACTED', 'ENROLLED', 'NOT_INTERESTED'];

function validateDemoRequest(body) {
  const errors = [];
  const b = body || {};
  const name = String(b.name || '').trim();
  const phone = String(b.phone || '').trim();
  const email = String(b.email || '').trim();
  const course = String(b.course || '').trim();

  if (name.length < 2 || name.length > 30) errors.push('Name must be 2 to 30 characters');
  if (!/^[0-9]{10}$/.test(phone)) errors.push('Phone number must be exactly 10 digits (numbers only)');
  if (email && (email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) errors.push('Enter a valid email');
  if (!COURSES.includes(course)) errors.push('Select a valid course');

  return { errors, value: { name, phone, email: email || null, course } };
}

module.exports = { validateDemoRequest, COURSES, STATUSES };
