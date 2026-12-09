export type IntegrationCheckStatus =
  'Not checked' | 'Checking' | 'Verified' | 'Review required' | 'Failed';

export interface PhoneVerificationResult {
  status: Exclude<IntegrationCheckStatus, 'Not checked' | 'Checking'>;
  provider: string;
  checkedAt: string;
  message?: string;
}

export interface PhoneVerificationProvider {
  verify(phoneE164: string): Promise<PhoneVerificationResult>;
}

export interface FraudCheckRequest {
  phoneE164: string;
  customerName: string;
  tenantSubdomain: string;
}

export interface FraudCheckResult {
  status: Exclude<IntegrationCheckStatus, 'Not checked' | 'Checking'>;
  provider: string;
  checkedAt: string;
  message?: string;
}

export interface FraudCheckProvider {
  check(request: FraudCheckRequest): Promise<FraudCheckResult>;
}

export interface GuestShippingAddress {
  fullName: string;
  phoneE164: string;
  division: string;
  district: string;
  area: string;
  address: string;
  deliveryInstructions?: string;
}

export function normalizeBangladeshiPhone(value: string): string | null {
  const compact = value.trim().replace(/[\s()-]/g, '');
  const international = compact.startsWith('+')
    ? compact
    : compact.startsWith('880')
      ? `+${compact}`
      : compact.startsWith('01')
        ? `+880${compact.slice(1)}`
        : '';

  return /^\+8801[3-9]\d{8}$/.test(international) ? international : null;
}
