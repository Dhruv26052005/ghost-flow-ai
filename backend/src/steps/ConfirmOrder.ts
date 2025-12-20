/**
 * Step 4: Confirm Order
 * 
 * Final step that confirms the order completion.
 * Updates order status and sends confirmation email.
 */

export interface ConfirmationInput {
  orderId: string;
  reservationId: string;
  transactionId: string;
  email: string;
  amount: number;
}

export interface ConfirmationResult {
  orderId: string;
  status: 'CONFIRMED';
  transactionId: string;
  email: string;
  confirmedAt: string;
  confirmationId: string;
}

export class ConfirmOrder {
  name = 'ConfirmOrder';

  async execute(input: ConfirmationInput): Promise<ConfirmationResult> {
    console.log(`[${this.name}] Confirming order: ${input.orderId}`);

    // Simulate async operations (database update, email send)
    await this.sleep(150);

    // Generate confirmation ID
    const confirmationId = `CONF-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

    const result: ConfirmationResult = {
      orderId: input.orderId,
      status: 'CONFIRMED',
      transactionId: input.transactionId,
      email: input.email,
      confirmedAt: new Date().toISOString(),
      confirmationId
    };

    console.log(`[${this.name}] ✓ Order confirmed: ${confirmationId}`);
    console.log(`[${this.name}] Confirmation email sent to: ${input.email}`);

    return result;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
