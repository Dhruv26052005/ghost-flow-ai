/**
 * Step 3: Charge Payment
 * 
 * Simulates two payment providers:
 * - ProviderA: Always FAILS with timeout error (default)
 * - ProviderB: Always succeeds
 * 
 * This intentional failure demonstrates error handling and state tracking.
 */

import { Step, WorkflowContext } from '../core/types';

interface ChargeInput {
  orderId: string;
  reservationId: string;
  amount: number;
  email: string;
}

interface ChargeResult {
  orderId: string;
  transactionId: string;
  provider: string;
  status: 'CHARGED';
  amount: number;
  chargedAt: string;
}

type PaymentProvider = 'ProviderA' | 'ProviderB';

export class ChargePayment extends Step {
  name = 'ChargePayment';

  // Default provider (intentionally set to the failing one)
  private defaultProvider: PaymentProvider = 'ProviderA';

  async execute(input: ChargeInput, context: WorkflowContext): Promise<ChargeResult> {
    console.log(`[${this.name}] Attempting payment for order:`, input.orderId);

    // Use default provider (can be overridden in metadata for testing)
    const provider = (context.metadata?.paymentProvider as PaymentProvider) || this.defaultProvider;

    console.log(`[${this.name}] Using payment provider: ${provider}`);

    // Attempt charge based on provider
    if (provider === 'ProviderA') {
      return await this.chargeWithProviderA(input);
    } else {
      return await this.chargeWithProviderB(input);
    }
  }

  /**
   * ProviderA - Always fails with timeout
   */
  private async chargeWithProviderA(input: ChargeInput): Promise<ChargeResult> {
    console.log(`[${this.name}] Charging with ProviderA...`);
    
    // Simulate network delay
    await this.sleep(1500);

    // INTENTIONAL FAILURE
    throw new Error('ProviderA timeout: Payment gateway did not respond within 1500ms');
  }

  /**
   * ProviderB - Always succeeds
   */
  private async chargeWithProviderB(input: ChargeInput): Promise<ChargeResult> {
    console.log(`[${this.name}] Charging with ProviderB...`);
    
    // Simulate network delay
    await this.sleep(300);

    // Generate mock transaction ID
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;

    const result: ChargeResult = {
      orderId: input.orderId,
      transactionId,
      provider: 'ProviderB',
      status: 'CHARGED',
      amount: input.amount,
      chargedAt: new Date().toISOString()
    };

    console.log(`[${this.name}] Payment charged successfully:`, transactionId);

    return result;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
