export function generateUsername(restaurantSlug: string): string {
  // Use restaurant slug as base
  let username = restaurantSlug.toLowerCase();

  // Ensure valid characters only
  username = username.replace(/[^a-z0-9-_]/g, '');

  // Ensure length constraints
  if (username.length < 3) {
    username = `restaurant-${username}`;
  }
  if (username.length > 50) {
    username = username.substring(0, 50);
  }

  return username;
}

export function validateUsername(username: string): boolean {
  return /^[a-zA-Z0-9_-]{3,50}$/.test(username);
}
