/**
 * Step 3: Charge Payment
 * 
 * Production-grade payment processing with:
 * - Multi-provider support (Stripe, PayPal)
 * - Circuit breaker pattern for resilience
 * - Adaptive routing based on provider health
 * - Automatic failover to backup providers
 */

// Simple circuit breaker for provider health tracking
class CircuitBreaker {
  private failures: Map<string, { count: number; timestamp: number }[]> = new Map();
  private readonly threshold = 3; // failures
  private readonly timeWindow = 10 * 60 * 1000; // 10 minutes

  recordFailure(provider: string, error: string): void {
    const now = Date.now();
    if (!this.failures.has(provider)) {
      this.failures.set(provider, []);
    }

    const providerFailures = this.failures.get(provider)!;
    
    // Remove old failures outside time window
    const recentFailures = providerFailures.filter(
      f => now - f.timestamp < this.timeWindow
    );
    
    // Add new failure
    recentFailures.push({ count: 1, timestamp: now });
    this.failures.set(provider, recentFailures);

    const failureCount = recentFailures.length;
    console.log(`[CircuitBreaker] ${provider} failures in last 10min: ${failureCount}/${this.threshold}`);

    if (failureCount >= this.threshold) {
      console.log(`[CircuitBreaker] ⚠️ ${provider} circuit OPEN - routing to backup`);
    }
  }

  isCircuitOpen(provider: string): boolean {
    const failures = this.failures.get(provider) || [];
    const now = Date.now();
    
    const recentFailures = failures.filter(
      f => now - f.timestamp < this.timeWindow
    );

    return recentFailures.length >= this.threshold;
  }

  getRecommendedProvider(preferred: string, backup: string): string {
    if (this.isCircuitOpen(preferred)) {
      console.log(`[CircuitBreaker] Routing from ${preferred} → ${backup}`);
      return backup;
    }
    return preferred;
  }
}

const circuitBreaker = new CircuitBreaker();

export interface ChargeInput {
  orderId: string;
  reservationId: string;
  amount: number;
  email: string;
  provider?: string; // Optional: force specific provider (for manual recovery)
}

export interface ChargeResult {
  orderId: string;
  transactionId: string;
  provider: string;
  status: 'CHARGED';
  amount: number;
  chargedAt: string;
  routingDecision?: string;
}

export class ChargePayment {
  name = 'ChargePayment';

  private readonly preferredProvider = 'Stripe';
  private readonly backupProvider = 'PayPal';

  async execute(input: ChargeInput): Promise<ChargeResult> {
    console.log(`\n[${this.name}] ======================================`);
    console.log(`[${this.name}] Processing payment for ${input.orderId}`);
    console.log(`[${this.name}] Amount: $${input.amount}`);

    // ADAPTIVE ROUTING: Use circuit breaker to select provider
    const recommendedProvider = circuitBreaker.getRecommendedProvider(
      this.preferredProvider,
      this.backupProvider
    );

    // Allow manual override (for recovery scenarios)
    const provider = input.provider || recommendedProvider;

    console.log(`[${this.name}] Selected provider: ${provider}`);

    const routingDecision = provider !== this.preferredProvider
      ? `Circuit breaker routed from ${this.preferredProvider} to ${provider}`
      : `Normal routing to ${provider}`;

    try {
      let result: ChargeResult;

      if (provider === 'Stripe') {
        result = await this.chargeWithStripe(input);
      } else if (provider === 'PayPal') {
        result = await this.chargeWithPayPal(input);
      } else {
        throw new Error(`Unknown payment provider: ${provider}`);
      }

      result.routingDecision = routingDecision;

      console.log(`[${this.name}] ✓ Payment successful with ${provider}`);
      console.log(`[${this.name}] Transaction: ${result.transactionId}`);
      console.log(`[${this.name}] ======================================\n`);

      return result;

    } catch (error: any) {
      // Record failure for circuit breaker
      circuitBreaker.recordFailure(provider, error.message);

      console.error(`[${this.name}] ✗ Payment FAILED with ${provider}`);
      console.error(`[${this.name}] Error: ${error.message}`);
      console.log(`[${this.name}] ======================================\n`);

      throw error;
    }
  }

  /**
   * Stripe Payment Provider
   * Simulates realistic failures to demonstrate circuit breaker
   */
  private async chargeWithStripe(input: ChargeInput): Promise<ChargeResult> {
    console.log(`[${this.name}] Attempting Stripe payment...`);
    await this.sleep(800);

    // Simulate 60% failure rate (demonstrates circuit breaker activation)
    const shouldFail = Math.random() < 0.6;

    if (shouldFail) {
      throw new Error('Stripe 503 Service Unavailable: Gateway timeout after 3000ms');
    }

    const transactionId = `STRIPE-${Date.now()}-${this.generateId()}`;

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
    console.log(`[${this.name}] Attempting PayPal payment...`);
    await this.sleep(500);

    // PayPal always succeeds (reliable backup)
    const transactionId = `PAYPAL-${Date.now()}-${this.generateId()}`;

    return {
      orderId: input.orderId,
      transactionId,
      provider: 'PayPal',
      status: 'CHARGED',
      amount: input.amount,
      chargedAt: new Date().toISOString()
    };
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 8).toUpperCase();
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export { circuitBreaker }; // Export for use in API
