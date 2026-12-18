const rawEnvUrl = import.meta.env.VITE_API_URL || '';
const cleanedEnvUrl = rawEnvUrl
  .trim()
  .replace(/^\[+|\]+$/g, '')
  .replace(/^\(+|\)+$/g, '')
  .replace(/^https?:\/+/i, (m) => (m.toLowerCase().startsWith('http://') ? 'http://' : 'https://'));

const defaultEndpoint = 'https://eventosusfa-api-p8e6.onrender.com/api/events';
const candidate = (cleanedEnvUrl || defaultEndpoint).replace(/\/+$/, '');
const endpoint = /^https?:\/\//i.test(candidate)
  ? candidate
  : `https://${candidate.replace(/^\/+/, '')}`;

function toEmptyFieldMessage(msg) {
  if (typeof msg !== 'string') return 'El campo esta vacio';
  const clean = msg.trim();
  if (
    /^the .+ field is required\.?$/i.test(clean) ||
    /^el campo .+ es obligatorio\.?$/i.test(clean) ||
    /required/i.test(clean)
  ) {
    return 'El campo esta vacio';
  }
  return clean || 'El campo esta vacio';
}

function extractErrorMessage(payload, status) {
  if (payload && typeof payload === 'object') {
    if (payload.errors && typeof payload.errors === 'object') {
      const firstFieldErrors = Object.values(payload.errors)
        .flat()
        .filter(Boolean)
        .map(toEmptyFieldMessage);
      if (firstFieldErrors.length > 0) {
        return [...new Set(firstFieldErrors)].join(' ');
      }
    }
    if (typeof payload.message === 'string' && payload.message.trim() !== '') {
      return toEmptyFieldMessage(payload.message);
    }
  }
  return `Error HTTP ${status}`;
}

export async function getEvents() {
  const response = await fetch(endpoint, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status}`);
  }

  const payload = await response.json();
  return Array.isArray(payload) ? payload : (payload.data ?? []);
}

export async function saveEvent(eventData) {
  const hasId = eventData.id !== undefined && eventData.id !== null && eventData.id !== '';
  const url = hasId ? `${endpoint}/${eventData.id}` : endpoint;
  const method = hasId ? 'PUT' : 'POST';

  const body = {
    title: eventData.title,
    description: eventData.description,
    venue: eventData.venue,
    starts_at: eventData.starts_at,
    capacity: eventData.capacity === '' ? null : Number(eventData.capacity),
    status: eventData.status,
  };

  const response = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const err = new Error(extractErrorMessage(payload, response.status));
    err.status = response.status;
    err.fieldErrors = payload?.errors ?? {};
    throw err;
  }

  return payload?.data ?? payload;
}
