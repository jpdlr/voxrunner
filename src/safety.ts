const DENY_PATTERNS = [
  /\brm\s+-rf\b/i,
  /\bsudo\b/i,
  /\bcurl\b[^\n]*\|[^\n]*(sh|bash|zsh)/i,
  /\bdd\s+if=/i,
  /\bmkfs\b/i
];

export function validateCommand(command: string): { ok: true } | { ok: false; reason: string } {
  const trimmed = command.trim();
  if (trimmed.length === 0) {
    return { ok: false, reason: "Command is empty." };
  }

  for (const pattern of DENY_PATTERNS) {
    if (pattern.test(trimmed)) {
      return { ok: false, reason: "Command matches a blocked safety pattern." };
    }
  }

  return { ok: true };
}
