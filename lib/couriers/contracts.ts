import { GuestShippingAddress } from '@/lib/checkout';

export type CourierProviderId = 'pathao' | 'steadfast' | 'carrybee';

export interface CourierProviderConfiguration {
  provider: CourierProviderId;
  enabled: boolean;
  credentialReference: string | null;
}

export interface CourierRecipientAddress {
  division: string;
  district: string;
  area: string;
  addressLine: string;
  deliveryInstructions?: string;
}

export interface CourierParcelItem {
  productId: number;
  name: string;
  quantity: number;
}

export interface CourierMoney {
  amount: number;
  currency: string;
}

export interface ShipmentRequest {
  recipient: {
    fullName: string;
    phoneE164: string;
    address: CourierRecipientAddress;
  };
  parcel: {
    items: CourierParcelItem[];
    itemCount: number;
    cashOnDeliveryAmount?: CourierMoney;
  };
  tenantSubdomain: string;
}

export type NormalizedShipmentStatus =
  | 'pending'
  | 'booked'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'cancelled'
  | 'failed'
  | 'unknown';

export interface NormalizedShipment {
  provider: CourierProviderId;
  trackingNumber: string;
  status: NormalizedShipmentStatus;
  providerReference?: string;
}

export interface DeliveryChargeQuote {
  amount: number;
  currency: string;
  quotedAt: string;
}

export interface CourierError {
  code: string;
  message: string;
  retryable: boolean;
}

export type CourierResult<T> = { ok: true; value: T } | { ok: false; error: CourierError };

export interface CourierAdapter {
  provider: CourierProviderId;
  getDeliveryCharge(request: ShipmentRequest): Promise<CourierResult<DeliveryChargeQuote>>;
  createShipment(request: ShipmentRequest): Promise<CourierResult<NormalizedShipment>>;
  getShipmentStatus(trackingNumber: string): Promise<CourierResult<NormalizedShipment>>;
}

export type CourierAdapterRegistry = Partial<Record<CourierProviderId, CourierAdapter>>;

export function mapGuestAddressToCourier(address: GuestShippingAddress): CourierRecipientAddress {
  return {
    division: address.division,
    district: address.district,
    area: address.area,
    addressLine: address.address,
    deliveryInstructions: address.deliveryInstructions,
  };
}

export function mapCartItemsToCourierParcel(
  items: ReadonlyArray<{ productId: number; name: string; quantity: number }>,
): ShipmentRequest['parcel'] {
  return {
    items: items.map(({ productId, name, quantity }) => ({ productId, name, quantity })),
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
  };
}
