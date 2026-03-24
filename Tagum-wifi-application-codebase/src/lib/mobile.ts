const PH_COUNTRY_CODE = '63';

export function normalizePhilippineMobileNumber(input: string) {
  const trimmed = input.trim();

  if (!trimmed) {
    return null;
  }

  const digitsOnly = trimmed.replace(/\D/g, '');

  if (digitsOnly.startsWith(`0`) && digitsOnly.length === 11) {
    return `+${PH_COUNTRY_CODE}${digitsOnly.slice(1)}`;
  }

  if (digitsOnly.startsWith(`9`) && digitsOnly.length === 10) {
    return `+${PH_COUNTRY_CODE}${digitsOnly}`;
  }

  if (digitsOnly.startsWith(`${PH_COUNTRY_CODE}9`) && digitsOnly.length === 12) {
    return `+${digitsOnly}`;
  }

  return null;
}

export function isValidPhilippineMobileNumber(input: string) {
  return normalizePhilippineMobileNumber(input) !== null;
}

export function formatPortalMobileLabel(input: string | null) {
  if (!input) {
    return 'Not registered';
  }

  const digitsOnly = input.replace(/\D/g, '');

  if (digitsOnly.length === 12 && digitsOnly.startsWith(`${PH_COUNTRY_CODE}9`)) {
    return `+${digitsOnly.slice(0, 2)} ${digitsOnly.slice(2, 5)} ${digitsOnly.slice(5, 8)} ${digitsOnly.slice(8)}`;
  }

  return input;
}
