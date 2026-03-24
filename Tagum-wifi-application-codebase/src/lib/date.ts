const longDateFormatter = new Intl.DateTimeFormat('en-PH', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('en-PH', {
  hour: 'numeric',
  minute: '2-digit',
});

export function formatDate(date: string) {
  return longDateFormatter.format(new Date(date));
}

export function formatDateTime(date: string) {
  const parsed = new Date(date);
  return `${longDateFormatter.format(parsed)} - ${timeFormatter.format(parsed)}`;
}

export function formatOptionalDateTime(date: string | null, fallback = 'Starts when you connect') {
  if (!date) {
    return fallback;
  }

  return formatDateTime(date);
}

export function formatLastUpdated(date: string) {
  return `Last updated ${formatDateTime(date)}`;
}

export function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) {
    return 'Good morning';
  }

  if (hour < 18) {
    return 'Good afternoon';
  }

  return 'Good evening';
}
