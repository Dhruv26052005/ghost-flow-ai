/**
 * Health Monitor Service
 * Continuously monitors backend health and detects failures
 */

import axios from 'axios';
import { EventEmitter } from 'events';

export interface HealthCheckResult {
  timestamp: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  responseTime: number;
  details: {
    service: string;
    uptime?: number;
    memory?: NodeJS.MemoryUsage;
    errors?: string[];
  };
}

export interface MonitorConfig {
  checkInterval: number; // milliseconds
  timeout: number; // milliseconds
  healthEndpoint: string;
  failureThreshold: number; // consecutive failures before triggering alert
}

export class HealthMonitor extends EventEmitter {
  private config: MonitorConfig;
  private intervalId: NodeJS.Timeout | null = null;
  private consecutiveFailures: number = 0;
  private isMonitoring: boolean = false;
  private healthHistory: HealthCheckResult[] = [];
  private maxHistorySize: number = 100;

  constructor(config: MonitorConfig) {
    super();
    this.config = config;
  }

  /**
   * Start continuous health monitoring
   */
  start(): void {
    if (this.isMonitoring) {
      console.log('[Health Monitor] Already monitoring');
      return;
    }

    console.log('[Health Monitor] Starting health checks...');
    this.isMonitoring = true;
    
    // Immediate first check
    this.performHealthCheck();

    // Schedule periodic checks
    this.intervalId = setInterval(() => {
      this.performHealthCheck();
    }, this.config.checkInterval);
  }

  /**
   * Stop monitoring
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isMonitoring = false;
    console.log('[Health Monitor] Stopped');
  }

  /**
   * Perform a single health check
   */
  private async performHealthCheck(): Promise<void> {
    const startTime = Date.now();
    
    try {
      const response = await axios.get(this.config.healthEndpoint, {
        timeout: this.config.timeout,
      });

      const responseTime = Date.now() - startTime;
      
      const result: HealthCheckResult = {
        timestamp: new Date().toISOString(),
        status: response.status === 200 ? 'healthy' : 'degraded',
        responseTime,
        details: {
          service: response.data?.service || 'Unknown',
          uptime: response.data?.uptime,
          memory: process.memoryUsage(),
        },
      };

      this.addToHistory(result);
      this.consecutiveFailures = 0;
      this.emit('health-check', result);

      // Check for degraded performance
      if (responseTime > this.config.timeout * 0.8) {
        this.emit('performance-degraded', result);
      }

    } catch (error: any) {
      this.consecutiveFailures++;
      
      const result: HealthCheckResult = {
        timestamp: new Date().toISOString(),
        status: 'unhealthy',
        responseTime: Date.now() - startTime,
        details: {
          service: 'Backend',
          errors: [error.message],
        },
      };

      this.addToHistory(result);
      this.emit('health-check', result);

      console.error(`[Health Monitor] Check failed (${this.consecutiveFailures}/${this.config.failureThreshold}):`, error.message);

      // Trigger failure alert if threshold reached
      if (this.consecutiveFailures >= this.config.failureThreshold) {
        this.emit('failure-detected', {
          consecutiveFailures: this.consecutiveFailures,
          lastError: error.message,
          timestamp: new Date().toISOString(),
        });
      }
    }
  }

  /**
   * Add result to history
   */
  private addToHistory(result: HealthCheckResult): void {
    this.healthHistory.unshift(result);
    if (this.healthHistory.length > this.maxHistorySize) {
      this.healthHistory.pop();
    }
  }

  /**
   * Get health history
   */
  getHistory(limit?: number): HealthCheckResult[] {
    return limit ? this.healthHistory.slice(0, limit) : this.healthHistory;
  }

  /**
   * Get current status
   */
  getStatus() {
    const latestCheck = this.healthHistory[0];
    return {
      isMonitoring: this.isMonitoring,
      consecutiveFailures: this.consecutiveFailures,
      latestCheck,
      totalChecks: this.healthHistory.length,
      healthyChecks: this.healthHistory.filter(h => h.status === 'healthy').length,
      unhealthyChecks: this.healthHistory.filter(h => h.status === 'unhealthy').length,
    };
  }

  /**
   * Analyze health trends
   */
  analyzeHealthTrends() {
    if (this.healthHistory.length === 0) {
      return { trend: 'unknown', avgResponseTime: 0, uptimePercentage: 0 };
    }

    const recentChecks = this.healthHistory.slice(0, 20);
    const healthyCount = recentChecks.filter(h => h.status === 'healthy').length;
    const avgResponseTime = recentChecks.reduce((sum, h) => sum + h.responseTime, 0) / recentChecks.length;
    const uptimePercentage = (healthyCount / recentChecks.length) * 100;

    let trend: 'improving' | 'stable' | 'degrading' = 'stable';
    
    if (recentChecks.length >= 10) {
      const firstHalf = recentChecks.slice(0, 5);
      const secondHalf = recentChecks.slice(5, 10);
      
      const firstHalfHealthy = firstHalf.filter(h => h.status === 'healthy').length;
      const secondHalfHealthy = secondHalf.filter(h => h.status === 'healthy').length;
      
      if (firstHalfHealthy > secondHalfHealthy + 1) {
        trend = 'improving';
      } else if (secondHalfHealthy > firstHalfHealthy + 1) {
        trend = 'degrading';
      }
    }

    return {
      trend,
      avgResponseTime: Math.round(avgResponseTime),
      uptimePercentage: Math.round(uptimePercentage * 100) / 100,
      recentChecks: recentChecks.length,
    };
  }

  /**
   * Force a manual health check
   */
  async checkNow(): Promise<HealthCheckResult> {
    await this.performHealthCheck();
    return this.healthHistory[0];
  }
}
