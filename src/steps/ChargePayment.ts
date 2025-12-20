/**
 * Step 3: Charge Payment
 * 
 * Production-grade payment processing with:
 * - Multi-provider support (Stripe, PayPal)
 * - Circuit breaker integration
 * - Adaptive routing based on provider health
 * - Failure tracking and reporting
 */

import { Step, WorkflowContext } from '../core/types';
import { circuitBreaker } from '../core/providerCircuitBreaker';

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
  routingDecision?: string; // Added for observability
}

type PaymentProvider = 'Stripe' | 'PayPal';

export class ChargePayment extends Step {
  name = 'ChargePayment';

  // Preferred provider (will fail sometimes to demonstrate circuit breaker)
  private preferredProvider: PaymentProvider = 'Stripe';
  private backupProvider: PaymentProvider = 'PayPal';

  async execute(input: ChargeInput, context: WorkflowContext): Promise<ChargeResult> {
    console.log(`\n[${this.name}] ========================================`);
    console.log(`[${this.name}] Processing payment for order: ${input.orderId}`);
    console.log(`[${this.name}] Amount: $${input.amount}`);

    // ADAPTIVE ROUTING: Check circuit breaker before attempting payment
    const recommendedProvider = circuitBreaker.getRecommendedProvider(
      this.preferredProvider,
      this.backupProvider
    );

    // Allow manual override from context (for testing/recovery)
    const provider = (context.metadata?.paymentProvider as PaymentProvider) || recommendedProvider;

    console.log(`[${this.name}] Selected provider: ${provider}`);

    // Record routing decision in context for observability
    const routingDecision = provider !== this.preferredProvider
      ? `Circuit breaker routed from ${this.preferredProvider} to ${provider}`
      : `Normal routing to ${provider}`;

    try {
      let result: ChargeResult;

      if (provider === 'Stripe') {
        result = await this.chargeWithStripe(input);
      } else {
        result = await this.chargeWithPayPal(input);
      }

      // Add routing info to result
      result.routingDecision = routingDecision;

      console.log(`[${this.name}] Payment successful with ${provider}`);
      console.log(`[${this.name}] Transaction ID: ${result.transactionId}`);
      console.log(`[${this.name}] ========================================\n`);

      return result;

    } catch (error: any) {
      // Record failure in circuit breaker
      circuitBreaker.recordFailure(provider, error.message);

      console.error(`[${this.name}] Payment FAILED with ${provider}:`, error.message);
      console.log(`[${this.name}] ========================================\n`);

      // Re-throw to trigger workflow failure
      throw error;
    }
  }

  /**
   * Stripe Payment Provider
   * Simulates occasional failures to demonstrate circuit breaker
   */
  private async chargeWithStripe(input: ChargeInput): Promise<ChargeResult> {
    console.log(`[${this.name}] Charging with Stripe...`);
    
    // Simulate network delay
    await this.sleep(800);

    // Simulate 60% failure rate for Stripe (to trigger circuit breaker)
    const shouldFail = Math.random() < 0.6;

    if (shouldFail) {
      throw new Error('Stripe Gateway Timeout: Request timed out after 3000ms');
    }

    // Success case
    const transactionId = `STRIPE-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;

    return {
      orderId: input.orderId,
      transactionId,
      provider: 'Stripe',
      status: 'CHARGED',
      amount: input.amount,
      chargedAt: new Date().toISOString()
    };
  }

  /**
   * PayPal Payment Provider (Backup)
   * Always succeeds to demonstrate successful failover
   */
  private async chargeWithPayPal(input: ChargeInput): Promise<ChargeResult> {
    console.log(`[${this.name}] Charging with PayPal (backup)...`);
    
    // Simulate network delay
    await this.sleep(500);

    // PayPal always succeeds (backup provider)
    const transactionId = `PAYPAL-${Date.now()}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`;

    return {
      orderId: input.orderId,
      transactionId,
      provider: 'PayPal',
      status: 'CHARGED',
      amount: input.amount,
      chargedAt: new Date().toISOString()
    };
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

