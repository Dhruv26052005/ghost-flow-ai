/**
 * AI Auto-Repair Service
 * Uses AI to diagnose failures and generate repair actions
 */

import { HealthCheckResult } from './HealthMonitor';

export interface FailureContext {
  timestamp: string;
  consecutiveFailures: number;
  lastError: string;
  healthHistory: HealthCheckResult[];
  recentCommits?: any[];
  openIssues?: any[];
}

export interface RepairAction {
  id: string;
  type: 'restart' | 'rollback' | 'config-change' | 'dependency-update' | 'manual';
  priority: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  steps: string[];
  estimatedTime: string;
  confidence: number; // 0-100
  reasoning: string;
}

export interface DiagnosisReport {
  timestamp: string;
  rootCause: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  impact: string;
  suggestedActions: RepairAction[];
  aiAnalysis: string;
}

export class AIAutoRepair {
  
  /**
   * Analyze failure and generate diagnosis
   */
  async diagnoseFailure(context: FailureContext): Promise<DiagnosisReport> {
    console.log('[AI Auto-Repair] Analyzing failure...');

    // AI-powered analysis (simulated - can integrate with real AI APIs)
    const analysis = this.performAIAnalysis(context);
    const rootCause = this.identifyRootCause(context);
    const severity = this.assessSeverity(context);
    const suggestedActions = this.generateRepairActions(context, rootCause);

    const report: DiagnosisReport = {
      timestamp: new Date().toISOString(),
      rootCause,
      severity,
      impact: this.assessImpact(context, severity),
      suggestedActions,
      aiAnalysis: analysis,
    };

    console.log('[AI Auto-Repair] Diagnosis complete:', report.rootCause);
    return report;
  }

  /**
   * Perform AI analysis on the failure context
   */
  private performAIAnalysis(context: FailureContext): string {
    const patterns = [];

    // Analyze failure patterns
    if (context.consecutiveFailures > 5) {
      patterns.push('Sustained service outage detected');
    }

    // Analyze health trends
    const unhealthyCount = context.healthHistory.filter(h => h.status === 'unhealthy').length;
    if (unhealthyCount > context.healthHistory.length * 0.5) {
      patterns.push('High frequency of health check failures');
    }

    // Analyze error messages
    if (context.lastError.includes('ECONNREFUSED')) {
      patterns.push('Connection refused - service may not be running');
    } else if (context.lastError.includes('timeout')) {
      patterns.push('Request timeout - service is slow or unresponsive');
    } else if (context.lastError.includes('ENOTFOUND')) {
      patterns.push('DNS resolution failure - network or configuration issue');
    }

    // Analyze recent code changes
    if (context.recentCommits && context.recentCommits.length > 0) {
      patterns.push(`${context.recentCommits.length} recent commit(s) detected - may have introduced bugs`);
    }

    const analysis = patterns.length > 0 
      ? `Analysis: ${patterns.join('. ')}.`
      : 'No clear patterns identified. Further investigation required.';

    return analysis;
  }

  /**
   * Identify root cause based on context
   */
  private identifyRootCause(context: FailureContext): string {
    if (context.lastError.includes('ECONNREFUSED')) {
      return 'Backend service is not running or not accessible';
    }
    
    if (context.lastError.includes('timeout')) {
      return 'Backend service is running but not responding in time';
    }

    if (context.lastError.includes('ENOTFOUND')) {
      return 'Network connectivity or DNS resolution issue';
    }

    if (context.lastError.includes('500') || context.lastError.includes('Internal Server Error')) {
      return 'Backend service crashed or encountered internal error';
    }

    if (context.lastError.includes('memory')) {
      return 'Out of memory error - resource exhaustion';
    }

    if (context.recentCommits && context.recentCommits.length > 0) {
      return 'Recent code changes may have introduced bugs';
    }

    return 'Unknown root cause - requires manual investigation';
  }

  /**
   * Assess severity of the failure
   */
  private assessSeverity(context: FailureContext): 'critical' | 'high' | 'medium' | 'low' {
    if (context.consecutiveFailures >= 10) return 'critical';
    if (context.consecutiveFailures >= 5) return 'high';
    if (context.consecutiveFailures >= 3) return 'medium';
    return 'low';
  }

  /**
   * Assess business impact
   */
  private assessImpact(context: FailureContext, severity: string): string {
    const impactMap = {
      critical: 'Complete service outage - all operations blocked',
      high: 'Severe degradation - most operations affected',
      medium: 'Partial degradation - some operations affected',
      low: 'Minor issues - limited impact on operations',
    };

    return impactMap[severity as keyof typeof impactMap];
  }

  /**
   * Generate repair actions based on diagnosis
   */
  private generateRepairActions(context: FailureContext, rootCause: string): RepairAction[] {
    const actions: RepairAction[] = [];

    // Service restart action
    if (rootCause.includes('not running') || rootCause.includes('crashed')) {
      actions.push({
        id: 'restart-service',
        type: 'restart',
        priority: 'critical',
        description: 'Restart the backend service',
        steps: [
          'Stop the current backend process',
          'Clear any stale process locks',
          'Restart the service with fresh configuration',
          'Verify health check passes',
        ],
        estimatedTime: '1-2 minutes',
        confidence: 90,
        reasoning: 'Service appears to be down. A restart will restore functionality.',
      });
    }

    // Performance optimization
    if (rootCause.includes('not responding in time')) {
      actions.push({
        id: 'optimize-performance',
        type: 'config-change',
        priority: 'high',
        description: 'Optimize service performance settings',
        steps: [
          'Increase timeout thresholds',
          'Enable connection pooling',
          'Clear cache if applicable',
          'Review and optimize slow queries/operations',
        ],
        estimatedTime: '5-10 minutes',
        confidence: 70,
        reasoning: 'Service is slow. Performance optimizations may help.',
      });
    }

    // Rollback action
    if (context.recentCommits && context.recentCommits.length > 0) {
      actions.push({
        id: 'rollback-changes',
        type: 'rollback',
        priority: 'high',
        description: 'Rollback recent code changes',
        steps: [
          'Identify the last stable commit',
          'Checkout the previous working version',
          'Rebuild and redeploy the service',
          'Verify health checks pass',
          'Create incident report for failed deployment',
        ],
        estimatedTime: '3-5 minutes',
        confidence: 85,
        reasoning: 'Recent commits detected. Rolling back may restore stability.',
      });
    }

    // Network troubleshooting
    if (rootCause.includes('Network') || rootCause.includes('DNS')) {
      actions.push({
        id: 'fix-network',
        type: 'config-change',
        priority: 'high',
        description: 'Troubleshoot network connectivity',
        steps: [
          'Verify network connectivity',
          'Check DNS resolution',
          'Verify firewall rules',
          'Test endpoint accessibility',
          'Update network configuration if needed',
        ],
        estimatedTime: '5-15 minutes',
        confidence: 60,
        reasoning: 'Network issues detected. Manual network troubleshooting required.',
      });
    }

    // Memory issue handling
    if (rootCause.includes('memory')) {
      actions.push({
        id: 'fix-memory',
        type: 'restart',
        priority: 'critical',
        description: 'Resolve memory issues',
        steps: [
          'Restart service to clear memory',
          'Increase memory allocation',
          'Enable memory leak detection',
          'Review memory-intensive operations',
        ],
        estimatedTime: '2-5 minutes',
        confidence: 80,
        reasoning: 'Memory exhaustion detected. Restart and configuration changes needed.',
      });
    }

    // Fallback manual investigation
    if (actions.length === 0) {
      actions.push({
        id: 'manual-investigation',
        type: 'manual',
        priority: 'medium',
        description: 'Manual investigation required',
        steps: [
          'Review error logs in detail',
          'Check system resources (CPU, memory, disk)',
          'Verify dependencies and external services',
          'Consult with development team',
        ],
        estimatedTime: '15-30 minutes',
        confidence: 40,
        reasoning: 'Root cause unclear. Manual investigation by human operator required.',
      });
    }

    return actions.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Select the best repair action
   */
  selectBestAction(actions: RepairAction[]): RepairAction {
    // Prioritize by confidence and priority
    const priorityWeight = { critical: 4, high: 3, medium: 2, low: 1 };
    
    return actions.reduce((best, current) => {
      const bestScore = best.confidence + (priorityWeight[best.priority] * 10);
      const currentScore = current.confidence + (priorityWeight[current.priority] * 10);
      return currentScore > bestScore ? current : best;
    });
  }

  /**
   * Generate human-readable report
   */
  generateReport(diagnosis: DiagnosisReport): string {
    const lines = [
      '🔍 AI Auto-Repair Diagnosis Report',
      '═'.repeat(50),
      `📅 Timestamp: ${diagnosis.timestamp}`,
      `🎯 Root Cause: ${diagnosis.rootCause}`,
      `⚠️  Severity: ${diagnosis.severity.toUpperCase()}`,
      `💥 Impact: ${diagnosis.impact}`,
      '',
      '🤖 AI Analysis:',
      diagnosis.aiAnalysis,
      '',
      '🔧 Suggested Repair Actions:',
      '',
    ];

    diagnosis.suggestedActions.forEach((action, index) => {
      lines.push(`${index + 1}. ${action.description} [${action.type}]`);
      lines.push(`   Priority: ${action.priority} | Confidence: ${action.confidence}%`);
      lines.push(`   Time: ${action.estimatedTime}`);
      lines.push(`   Reasoning: ${action.reasoning}`);
      lines.push('');
    });

    return lines.join('\n');
  }
}
