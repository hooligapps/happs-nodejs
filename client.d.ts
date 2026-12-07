export interface TokenPayload {
  sub: string;
  userId?: string;
  verified: boolean;
  aud: string | string[];
  exp: number;
  jti: string;
}

export interface Profile {
  publicId: string;
  portalId?: string | null;
  userId?: string | null;
  verified: boolean;
  /** Confirmed portal account email; null for guests or unconfirmed addresses. */
  email?: string | null;
  /** Saved portal account locale, or null for guests and accounts without one. */
  locale?: string | null;
  registeredAt: string;
}

export interface PaymentInitParams {
  publicId: string;
  pid: string;
  name: string;
  price: number;
  currency: string;
  desc: string;
}

export interface PaymentInitResult {
  orderId: string;
}

export interface UserPaymentInitParams {
  userId: string;
  pid: string;
  name: string;
  price: number;
  currency: string;
  desc: string;
}

export interface UserPaymentInitResult {
  publicId: string;
  orderId: string;
  paymentUrl: string;
}

export interface PaymentStatus {
  orderId: string;
  purchaseId: string;
  status: "approved" | "denied" | "pending";
  transactionId: string | null;
  isTest: boolean;
}

export interface SessionLinkResult {
  url: string;
  expiresIn: number;
}

/** Canonical game user binding contract. */
export interface BindUserIdParams {
  publicId: string;
  userId: string;
}

export interface BindUserIdResult {
  publicId: string;
  userId: string;
}

export interface AccountMigrationParams {
  userId: string;
  email: string;
  credential: {
    algorithm?: "bcrypt";
    hash: string;
  };
}

export interface AccountMigrationResult {
  publicId: string;
}

export interface SubmitGameSessionParams {
  authId: string;
  userId?: string;
}

export interface SubmitGameSessionResult {
  redirectUrl: string;
}

export interface VerifyHAppsRequestParams {
  secret: string;
  method: string;
  path: string;
  timestamp: string;
  signature: string;
  body?: any;
  clientId?: string;
  expectedClientId?: string;
  maxAgeSeconds?: number;
  now?: number;
}

export interface PortalPaymentValidationRequest {
  publicId: string;
  requestId: string;
  productId: string;
  price: number;
  currency: string;
  desc: string;
}

export interface PortalPaymentValidationProduct {
  productId: string;
  price: number;
  currency: string;
  desc: string;
  name?: string;
}

export type PortalPaymentValidationResponse =
  | { ok: true; product: PortalPaymentValidationProduct }
  | { ok: false; error: string };

export interface PortalRewardPostback {
  grantId: string;
  publicId: string;
  reward: { type: "package"; packageId: string };
  content: { locale: string; title: string; description: string; reward_text: string | null };
}

export interface PortalPaymentPostback {
  publicId: string;
  orderId: string;
  requestId: string;
  status: "approved" | "denied";
  transactionId: string | null;
  price: string;
  currency: string;
  isTest: boolean;
}

export class HAppsClient {
  constructor(platformUrl: string, clientId: string, secret: string, timeout?: number);
  maxRetries: number;
  retryDelayMs: number;

  createSignature(method: string, path: string, timestamp: string, body?: any): string;
  createHeaders(method: string, path: string, body?: any): Record<string, string>;

  verifyToken(token: string): Promise<TokenPayload>;
  getProfile(publicId: string): Promise<Profile>;
  getProfileByEmail(email: string): Promise<Profile>;

  initPayment(
    publicId: string,
    pid: string,
    name: string,
    price: number,
    currency: string,
    desc: string,
  ): Promise<PaymentInitResult>;
  initPaymentByUserId(params: UserPaymentInitParams): Promise<UserPaymentInitResult>;
  getPayment(orderId: string): Promise<PaymentStatus>;
  createSessionLink(publicId: string): Promise<SessionLinkResult>;
  bindUserId(params: BindUserIdParams): Promise<BindUserIdResult>;
  unlinkGameUser(userId: string): Promise<{ status: "unlinked" | "not_found" }>;
  migrateAccount(params: AccountMigrationParams): Promise<AccountMigrationResult>;
  submitGameSession(params: SubmitGameSessionParams): Promise<SubmitGameSessionResult>;

  verifyTokenJWKS(token: string): Promise<TokenPayload>;

  static requirePayloadString(payload: any, fieldName: string): string;
  static requirePayloadPositiveNumber(payload: any, fieldName: string): number;
  static assertServerString(value: unknown, fieldName: string): void;
  static normalizePlatformUrl(value: string): string;
  static createHAppsSignature(
    secret: string,
    method: string,
    path: string,
    timestamp: string,
    body?: any,
  ): string;
  static verifyHAppsRequest(params: VerifyHAppsRequestParams): true;
  static parsePaymentValidationRequest(payload: any): PortalPaymentValidationRequest;
  static parsePaymentPostback(payload: any): PortalPaymentPostback;
  static parseRewardPostback(payload: any): PortalRewardPostback;
}

export class HAppsClientError extends Error {}

export class HAppsTimeoutError extends HAppsClientError {
  method: string;
  path: string;
}

export class HAppsHttpError extends HAppsClientError {
  status: number;
  method: string;
  path: string;
  bodyText: string;
  errorCode?: string;
}

export class HAppsNetworkError extends HAppsClientError {
  method: string;
  path: string;
  cause: unknown;
}

export class HAppsSignatureError extends HAppsClientError {}
