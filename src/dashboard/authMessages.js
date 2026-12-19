// Same rule as minimum_password_length and password_requirements in supabase/config.jsonc.
export const PASSWORD_RULE = 'At least 10 characters, with a capital letter, a small letter and a number.';

export function isStrongPassword(password) {
  return password.length >= 10 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password);
}

const messages = {
  invalid_credentials: 'That email and password don’t match. Check them and try again.',
  email_address_invalid: 'That email address doesn’t look right. Check it and try again.',
  validation_failed: 'That email address doesn’t look right. Check it and try again.',
  weak_password: `Please choose a stronger password. ${PASSWORD_RULE}`,
  same_password: 'That is already your password. Please choose a different one.',
  over_email_send_rate_limit: 'Too many emails have been sent. Please wait an hour, then try again.',
  over_request_rate_limit: 'Too many tries. Please wait a few minutes, then try again.',
  session_not_found: 'Your link has run out. Please ask for a new one.',
};

export function errorMessage(error) {
  if (error.name === 'AuthSessionMissingError') return messages.session_not_found;
  return messages[error.code] ?? 'Something went wrong. Check your internet connection and try again.';
}
