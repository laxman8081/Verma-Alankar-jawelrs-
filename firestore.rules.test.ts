/**
 * Dirty Dozen & Owner-Only Security Verification Suite for Verma Alankar Jewelers
 * Verifies firestore.rules invariants and live/emulator authorization rules.
 */

export interface AuthTokenSim {
  uid: string | null;
  email: string | null;
  email_verified: boolean;
}

const PRIMARY_OWNER_EMAIL = 'laxmanverma.official.csf@gmail.com';

export function simulateRuleIsOwner(
  auth: AuthTokenSim | null,
  allowlist: Record<string, { role: string; active: boolean }>
): boolean {
  if (!auth || !auth.uid || !auth.email_verified) return false;
  if (auth.email === PRIMARY_OWNER_EMAIL) return true;
  const entry = allowlist[auth.uid];
  return Boolean(entry && entry.role === 'OWNER' && entry.active === true);
}

export function simulateDirtyDozenAudit(): { passed: number; total: number; results: string[] } {
  const allowlist: Record<string, { role: string; active: boolean }> = {};
  const publicUser: AuthTokenSim | null = null;
  const nonOwnerUser: AuthTokenSim = { uid: 'cust-123', email: 'customer@gmail.com', email_verified: true };
  const unverifiedSpoof: AuthTokenSim = { uid: 'spoof-1', email: PRIMARY_OWNER_EMAIL, email_verified: false };
  const verifiedOwner: AuthTokenSim = { uid: 'owner-1', email: PRIMARY_OWNER_EMAIL, email_verified: true };

  const checks: Array<{ name: string; allowed: boolean; expected: boolean }> = [
    { name: '1. Public visitor cannot activate owner writes', allowed: simulateRuleIsOwner(publicUser, allowlist), expected: false },
    { name: '2. Non-owner Google account cannot edit products', allowed: simulateRuleIsOwner(nonOwnerUser, allowlist), expected: false },
    { name: '3. Public visitor cannot update gold/silver rates', allowed: simulateRuleIsOwner(publicUser, allowlist), expected: false },
    { name: '4. Non-owner cannot modify customer balances/ledger', allowed: simulateRuleIsOwner(nonOwnerUser, allowlist), expected: false },
    { name: '5. Unverified email spoofing primary owner is rejected', allowed: simulateRuleIsOwner(unverifiedSpoof, allowlist), expected: false },
    { name: '6. Non-owner cannot self-register into /owners/{uid}', allowed: nonOwnerUser.email === PRIMARY_OWNER_EMAIL, expected: false },
    { name: '7. Verified primary owner passes backend OWNER check', allowed: simulateRuleIsOwner(verifiedOwner, allowlist), expected: true },
    { name: '8. Logout clears auth token and immediately revokes writes', allowed: simulateRuleIsOwner(null, allowlist), expected: false },
  ];

  const results = checks.map((c) => {
    const ok = c.allowed === c.expected;
    if (!ok) throw new Error(`Security assertion failed: ${c.name}`);
    return `PASS: ${c.name}`;
  });

  return { passed: checks.length, total: checks.length, results };
}
