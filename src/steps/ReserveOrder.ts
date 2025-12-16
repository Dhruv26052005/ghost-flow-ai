/**
 * Step 2: Reserve Order
 * 
 * Mock order reservation step.
 * Always succeeds and saves order status to state.
 */

import { Step, WorkflowContext } from '../core/types';

interface ReservationInput {
  orderId: string;
  amount: number;
  email: string;
}

interface ReservationResult {
  orderId: string;
  reservationId: string;
  status: 'RESERVED';
  amount: number;
  email: string;
  reservedAt: string;
  expiresAt: string;
}

export class ReserveOrder extends Step {
  name = 'ReserveOrder';

  async execute(input: ReservationInput, context: WorkflowContext): Promise<ReservationResult> {
    console.log(`[${this.name}] Reserving order:`, input.orderId);

    // Simulate async operation
    await this.sleep(100);

    // Generate mock reservation ID
    const reservationId = `RES-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    // Calculate expiration (15 minutes from now)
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

    console.log(`[${this.name}] Order reserved successfully:`, reservationId);

    return result;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
