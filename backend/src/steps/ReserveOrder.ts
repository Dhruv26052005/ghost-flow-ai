/**
 * Step 2: Reserve Order
 * 
 * Reserves the order in the system before payment.
 * Creates a time-limited reservation that expires if not confirmed.
 */

export interface ReservationInput {
  orderId: string;
  amount: number;
  email: string;
}

export interface ReservationResult {
  orderId: string;
  reservationId: string;
  status: 'RESERVED';
  amount: number;
  email: string;
  reservedAt: string;
  expiresAt: string;
}

export class ReserveOrder {
  name = 'ReserveOrder';

  async execute(input: ReservationInput): Promise<ReservationResult> {
    console.log(`[${this.name}] Reserving order: ${input.orderId}`);

    // Simulate async database operation
    await this.sleep(100);

    // Generate unique reservation ID
    const reservationId = `RES-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Set expiration to 15 minutes from now
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    const result: ReservationResult = {
      orderId: input.orderId,
      reservationId,
      status: 'RESERVED',
      amount: input.amount,
      email: input.email,
      reservedAt: new Date().toISOString(),
      expiresAt
    };

    console.log(`[${this.name}] ✓ Order reserved: ${reservationId}`);
    return result;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
