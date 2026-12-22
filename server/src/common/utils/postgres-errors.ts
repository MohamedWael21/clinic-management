function hasPostgresCode(error: unknown, code: string): boolean {
  let current: unknown = error;
  const visited = new Set<unknown>();

  while (typeof current === 'object' && current !== null && !visited.has(current)) {
    visited.add(current);

    if ('code' in current && current.code === code) {
      return true;
    }

    current = 'cause' in current ? current.cause : undefined;
  }

  return false;
}

export function isUniqueViolation(error: unknown): boolean {
  return hasPostgresCode(error, '23505');
}
