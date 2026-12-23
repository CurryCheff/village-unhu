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
  reauthentication_needed: 'For your security, this link has expired. Please sign out, then use Forgot password on the sign-in page to get a new link.',
  // From the invite-artist function (src/data/invite.js).
  not_signed_in: 'Your session has ended. Please sign out, sign in again and try once more.',
  invalid_session: 'Your session has ended. Please sign out, sign in again and try once more.',
  not_owner: 'Only the owner can invite artists.',
  email_exists: 'That email address has already been invited or already has an account.',
  artist_limit_reached: 'There are already 15 artists on the website. Hide one before inviting another.',
  email_rate_limited: 'Too many emails sent. Try again in an hour.',
  email_not_authorized: 'Invites can’t go to that address yet. Until the website has its own email set up, they only reach members of the Supabase team.',
  invalid_email: 'That email address doesn’t look right. Check it and try again.',
  invalid_display_name: 'Please enter the artist’s name, using at least one letter or number.',
  invite_failed: 'The invite email couldn’t be sent. Please try again in a few minutes.',
  save_failed: 'The invite didn’t go through, and nothing was saved. Please try again.',
  network: 'We couldn’t reach the server. Check your internet connection and try again. If it then says the email was already invited, the first try worked.',
};

export function errorMessage(error) {
  if (error.name === 'AuthSessionMissingError') return messages.session_not_found;
  return messages[error.code] ?? 'Something went wrong. Check your internet connection and try again.';
}
