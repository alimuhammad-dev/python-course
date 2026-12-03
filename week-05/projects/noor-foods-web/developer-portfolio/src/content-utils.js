export function filterProjects(projects, category) {
  return projects.filter(project => category === 'All' || project.category === category);
}

export function validateContact(fields) {
  const errors = {};
  for (const [key, label] of Object.entries({ name: 'your name', email: 'your email address', subject: 'a subject', message: 'a message' })) {
    if (!String(fields[key] || '').trim()) errors[key] = `Enter ${label}.`;
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  return errors;
}

export function buildMailto(recipient, { name, email, subject, message }) {
  const body = `${message.trim()}\n\n${name.trim()}\n${email.trim()}`;
  return `mailto:${recipient}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(body)}`;
}

export function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}
