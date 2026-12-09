# Courier Integration Preparation

## Current status

Pathao, Steadfast, and Carrybee have no verified backend adapter, API credentials, provider
documentation, quote, shipment booking, tracking, or webhook integration in this repository. The
frontend does not call private courier APIs and does not claim that booking or tracking works.
Provider cards in the ADMIN-only Store Settings page are status placeholders; they do not accept or
persist credentials.

The TypeScript integration boundary is in
[contracts.ts](../../lib/couriers/contracts.ts). It contains provider identifiers, server-side
configuration metadata, normalized recipient/parcel data, delivery quote and shipment result
types, a normalized shipment status, a `CourierAdapter` interface, and a registry type for
independently supplied adapters. It contains no provider URLs, provider request formats, secrets,
or live adapter implementation.

## Providers

| Provider | Status | What is needed before implementation |
| --- | --- | --- |
| Pathao | Not configured; no calls made | Official API documentation, account/environment setup, credential and token lifecycle details, quote/booking/tracking/webhook contracts, supported service areas, and test credentials. |
| Steadfast | Not configured; no calls made | Official API documentation, account/environment setup, authentication and credential details, quote/booking/tracking/webhook contracts, and test credentials. |
| Carrybee | Not configured; no calls made | Official API documentation, account/environment setup, authentication and credential details, quote/booking/tracking/webhook contracts, and test credentials. |

No endpoint, header, payload, response, event, or status mapping should be inferred from these
provider names. Implement each adapter independently only after the actual provider specification
and backend integration contract are supplied.

## Data contracts prepared

- **Provider selection:** `CourierProviderId` is the union `pathao | steadfast | carrybee`.
- **Configuration:** `CourierProviderConfiguration` describes provider selection and enabled
  state. `credentialReference` is an opaque reference for a trusted backend secret store; it is
  not a credential and must not be used to pass secrets to the browser.
- **Address mapping:** the validated guest address maps full name, normalized phone, division,
  district, area/upazila, full address, and optional delivery instructions into a normalized
  recipient address.
- **Parcel mapping:** items carry backend product ID, product name, and quantity. `itemCount` is
  produced by `mapCartItemsToCourierParcel`. COD amount is optional and requires a real amount and
  currency; the current frontend cannot populate it as a confirmed charge.
- **Delivery charge:** adapters return a real amount, currency, and quote timestamp. The UI must
  not assume a zero charge or display a quote unless an adapter returns one.
- **Shipment creation:** adapters return a normalized shipment with provider, actual tracking
  number, and normalized status. A placeholder must never manufacture these values.
- **Tracking/status:** `NormalizedShipmentStatus` offers a common model while retaining `unknown`
  for unrecognized provider states. Provider-specific values must be mapped based on documented
  responses.
- **Errors:** `CourierResult<T>` separates an actual successful result from a normalized error with
  provider code, message, and retryability.

## Required secure deployment design

1. Implement adapters in a trusted server-side backend service. Do not call provider endpoints from
   browser code, Next.js client components, or public environment variables.
2. Keep API keys, passwords, signing secrets, refresh tokens, and provider credentials in a
   server-managed secret store. Only a non-sensitive configuration status may be returned to the
   frontend.
3. Add tenant authorization and ownership checks to quote, booking, cancellation, and tracking
   operations. A caller-supplied tenant ID is not an authorization boundary.
4. Validate and normalize recipient addresses and phone numbers on the server. Provider-specific
   area identifiers and address rules must come from the provider's actual documentation.
5. Recalculate cart prices, stock, COD amount, and delivery charge server-side. Do not trust totals
   submitted by the browser.
6. Design duplicate-booking protection/idempotency, timeout handling, safe retry policy, rate
   limiting, and error mapping before enabling shipment creation.
7. Verify provider webhook signatures, reject replayed/invalid events, and scope shipment updates
   to the owning tenant. Do not trust a browser-provided status or tracking number.
8. Define the allowed normalized status transitions and retain provider response identifiers for
   support without logging secrets or unnecessary customer data.
9. Document consent, retention, access, and deletion rules for mobile numbers and shipping
   addresses shared with a courier.
10. Add integration tests using provider-approved sandbox credentials and fixtures only after the
    backend contract and official documentation are available.

## Frontend integration boundary

The frontend may eventually request courier operations only through a documented, authenticated or
tenant-authorized backend API. Until then:

- provider status is `Not configured`;
- delivery quote, shipment booking, tracking number, and shipment status are unavailable;
- no credentials are accepted in UI fields or sent to the browser;
- no provider result is synthesized; and
- cart/checkout do not claim delivery confirmation.

Backend source and database changes are outside this phase. The contracts here are preparation, not
a working courier integration.
