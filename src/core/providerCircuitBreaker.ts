/**
 * Provider Circuit Breaker
 * 
 * Tracks provider failures and implements circuit breaker pattern.
 * Prevents cascading failures by temporarily routing traffic away from
 * failing providers.
 * 
 * Features:
 * - Failure tracking with timestamps
 * - Configurable thresholds (failures & time window)
 * - Automatic circuit opening/closing
 * - Provider health monitoring
 */

export interface ProviderFailureRecord {
  provider: string;
  timestamp: string;
  error: string;
}

export interface CircuitBreakerConfig {
  maxFailures: number;      // Max failures before circuit opens
  timeWindowMs: number;      // Time window to track failures
}

export class ProviderCircuitBreaker {
  private failures: Map<string, ProviderFailureRecord[]> = new Map();
  private config: CircuitBreakerConfig;

  constructor(config?: Partial<CircuitBreakerConfig>) {
    // Default: 3 failures within 10 minutes opens circuit
    this.config = {
      maxFailures: config?.maxFailures || 3,
      timeWindowMs: config?.timeWindowMs || 10 * 60 * 1000
    };

    console.log('[CircuitBreaker] Initialized with config:', this.config);
  }

  /**
   * Record a provider failure
   * @param provider - Provider name (e.g., "Stripe", "PayPal")
   * @param error - Error message
   */
  recordFailure(provider: string, error: string): void {
    const record: ProviderFailureRecord = {
      provider,
      timestamp: new Date().toISOString(),
      error
    };

    if (!this.failures.has(provider)) {
      this.failures.set(provider, []);
    }

    this.failures.get(provider)!.push(record);

    console.log(`[CircuitBreaker] Recorded failure for ${provider}:`, error);
    console.log(`[CircuitBreaker] Total failures for ${provider}:`, this.failures.get(provider)!.length);
  }

  /**
   * Check if circuit is open for a provider
   * Circuit opens when failures exceed threshold within time window
   * 
   * @param provider - Provider name
   * @returns true if circuit is open (provider should be skipped)
   */
  isCircuitOpen(provider: string): boolean {
    const providerFailures = this.failures.get(provider) || [];
    
    if (providerFailures.length === 0) {
      return false;
    }

    // Get current time
    const now = Date.now();
    const windowStart = now - this.config.timeWindowMs;

    // Count failures within time window
    const recentFailures = providerFailures.filter(f => {
      const failureTime = new Date(f.timestamp).getTime();
      return failureTime >= windowStart;
    });

    // Update failures list to only keep recent ones (cleanup)
    this.failures.set(provider, recentFailures);

    // Check if threshold exceeded
    const isOpen = recentFailures.length >= this.config.maxFailures;

    if (isOpen) {
      console.log(`[CircuitBreaker] Circuit OPEN for ${provider} (${recentFailures.length} failures in last ${this.config.timeWindowMs / 1000}s)`);
    }

    return isOpen;
  }

  /**
   * Get routing recommendation before attempting payment
   * @param preferredProvider - Preferred provider to use
   * @param backupProvider - Backup provider if preferred is unavailable
   * @returns Recommended provider to use
   */
  getRecommendedProvider(preferredProvider: string, backupProvider: string): string {
    if (this.isCircuitOpen(preferredProvider)) {
      console.log(`[CircuitBreaker] Routing AWAY from ${preferredProvider} (circuit open)`);
      console.log(`[CircuitBreaker] Using backup provider: ${backupProvider}`);
      return backupProvider;
    }

    console.log(`[CircuitBreaker] Using preferred provider: ${preferredProvider}`);
    return preferredProvider;
  }

  /**
   * Get health status for all providers
   * Useful for observability/monitoring
   */
  getHealthStatus(): Record<string, { failures: number; circuitOpen: boolean }> {
    const status: Record<string, { failures: number; circuitOpen: boolean }> = {};

    for (const [provider, failures] of this.failures.entries()) {
      status[provider] = {
        failures: failures.length,
        circuitOpen: this.isCircuitOpen(provider)
      };
    }

    return status;
  }

  /**
   * Manually reset circuit for a provider
   * Useful for human operators
   */
  resetCircuit(provider: string): void {
    this.failures.delete(provider);
    console.log(`[CircuitBreaker] Circuit manually reset for ${provider}`);
  }

  /**
   * Clear all failure history
   * Useful for testing/debugging
   */
  clearAll(): void {
    this.failures.clear();
    console.log('[CircuitBreaker] All circuits cleared');
  }
}

// Global singleton instance
export const circuitBreaker = new ProviderCircuitBreaker();
