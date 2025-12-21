/**
 * Auto-Repair Orchestrator
 * Coordinates all monitoring and repair services
 */

import { GitHubMonitor, GitHubConfig } from './GitHubMonitor';
import { HealthMonitor, MonitorConfig } from './HealthMonitor';
import { AIAutoRepair, DiagnosisReport } from './AIAutoRepair';
import { RepairExecutor, RepairResult } from './RepairExecutor';
import cron from 'node-cron';

export interface OrchestratorConfig {
  github: GitHubConfig;
  monitoring: MonitorConfig;
  autoRepairEnabled: boolean;
  requireApproval: boolean;
}

export interface MonitoringStatus {
  isActive: boolean;
  githubConnected: boolean;
  healthMonitoring: boolean;
  autoRepairEnabled: boolean;
  lastCheck: string;
  diagnosticReports: DiagnosisReport[];
  repairHistory: RepairResult[];
}

export class AutoRepairOrchestrator {
  private githubMonitor: GitHubMonitor;
  private healthMonitor: HealthMonitor;
  private aiRepair: AIAutoRepair;
  private repairExecutor: RepairExecutor;
  private config: OrchestratorConfig;
  private isActive: boolean = false;
  private diagnosticReports: DiagnosisReport[] = [];
  private cronJob: cron.ScheduledTask | null = null;

  constructor(config: OrchestratorConfig) {
    this.config = config;
    this.githubMonitor = new GitHubMonitor(config.github);
    this.healthMonitor = new HealthMonitor(config.monitoring);
    this.aiRepair = new AIAutoRepair();
    this.repairExecutor = new RepairExecutor();

    this.setupEventHandlers();
  }

  /**
   * Setup event handlers for health monitoring
   */
  private setupEventHandlers(): void {
    // Handle failure detection
    this.healthMonitor.on('failure-detected', async (failureInfo) => {
      console.log('[Auto-Repair] ⚠️  Failure detected!');
      console.log(`Consecutive failures: ${failureInfo.consecutiveFailures}`);
      
      await this.handleFailure(failureInfo);
    });

    // Handle health checks
    this.healthMonitor.on('health-check', (result) => {
      // Log health status periodically
      if (result.status !== 'healthy') {
        console.log(`[Auto-Repair] Health: ${result.status} (${result.responseTime}ms)`);
      }
    });

    // Handle performance degradation
    this.healthMonitor.on('performance-degraded', (result) => {
      console.log('[Auto-Repair] ⚠️  Performance degradation detected');
    });
  }

  /**
   * Start the auto-repair orchestrator
   */
  async start(): Promise<void> {
    if (this.isActive) {
      console.log('[Auto-Repair] Already active');
      return;
    }

    console.log('\n' + '='.repeat(60));
    console.log('🤖 Starting Auto-Repair Orchestrator');
    console.log('='.repeat(60));

    // Test GitHub connection
    const githubConnected = await this.githubMonitor.testConnection();
    if (githubConnected) {
      console.log('✓ GitHub connection established');
      const stats = await this.githubMonitor.getRepoStats();
      console.log(`  Repository: ${stats.fullName}`);
      console.log(`  Last push: ${stats.lastPush}`);
    } else {
      console.log('✗ GitHub connection failed (will continue without GitHub monitoring)');
    }

    // Start health monitoring
    this.healthMonitor.start();
    console.log('✓ Health monitoring started');

    // Schedule periodic GitHub checks (every 5 minutes)
    if (githubConnected) {
      this.cronJob = cron.schedule('*/5 * * * *', async () => {
        await this.checkGitHubActivity();
      });
      console.log('✓ GitHub monitoring scheduled (every 5 minutes)');
    }

    this.isActive = true;
    console.log(`✓ Auto-repair: ${this.config.autoRepairEnabled ? 'ENABLED' : 'DISABLED'}`);
    console.log(`✓ Approval required: ${this.config.requireApproval ? 'YES' : 'NO'}`);
    console.log('='.repeat(60) + '\n');
  }

  /**
   * Stop the orchestrator
   */
  stop(): void {
    this.healthMonitor.stop();
    
    if (this.cronJob) {
      this.cronJob.stop();
      this.cronJob = null;
    }

    this.isActive = false;
    console.log('[Auto-Repair] Stopped');
  }

  /**
   * Handle detected failure
   */
  private async handleFailure(failureInfo: any): Promise<void> {
    try {
      // Gather context
      const healthHistory = this.healthMonitor.getHistory(20);
      const recentCommits = await this.getRecentCommits();

      const context = {
        timestamp: new Date().toISOString(),
        consecutiveFailures: failureInfo.consecutiveFailures,
        lastError: failureInfo.lastError,
        healthHistory,
        recentCommits,
      };

      // Diagnose with AI
      const diagnosis = await this.aiRepair.diagnoseFailure(context);
      this.diagnosticReports.unshift(diagnosis);

      // Log diagnosis
      console.log('\n' + this.aiRepair.generateReport(diagnosis));

      // Execute repair if enabled
      if (this.config.autoRepairEnabled && !this.config.requireApproval) {
        await this.executeAutoRepair(diagnosis);
      } else {
        console.log('[Auto-Repair] ⏸️  Waiting for manual approval');
      }

    } catch (error: any) {
      console.error('[Auto-Repair] Error handling failure:', error.message);
    }
  }

  /**
   * Execute automatic repair
   */
  private async executeAutoRepair(diagnosis: DiagnosisReport): Promise<void> {
    if (diagnosis.suggestedActions.length === 0) {
      console.log('[Auto-Repair] No repair actions available');
      return;
    }

    const bestAction = this.aiRepair.selectBestAction(diagnosis.suggestedActions);
    
    console.log(`[Auto-Repair] 🔧 Executing: ${bestAction.description}`);
    console.log(`Confidence: ${bestAction.confidence}% | Priority: ${bestAction.priority}`);

    const result = await this.repairExecutor.executeRepair(bestAction);

    if (result.success) {
      console.log('[Auto-Repair] ✓ Repair completed successfully');
      console.log(result.output);
    } else {
      console.log('[Auto-Repair] ✗ Repair failed');
      console.log(result.error);
    }
  }

  /**
   * Check GitHub for recent activity
   */
  private async checkGitHubActivity(): Promise<void> {
    try {
      const newCommits = await this.githubMonitor.checkForNewCommits();
      
      if (newCommits.length > 0) {
        console.log(`[GitHub] ${newCommits.length} new commit(s) detected:`);
        newCommits.forEach(commit => {
          console.log(`  - ${commit.message.split('\n')[0]} by ${commit.author}`);
        });
      }

      // Check for critical issues
      const issues = await this.githubMonitor.getIssues(['bug', 'critical']);
      if (issues.length > 0) {
        console.log(`[GitHub] ${issues.length} critical issue(s) open`);
      }

    } catch (error: any) {
      console.error('[GitHub] Error checking activity:', error.message);
    }
  }

  /**
   * Get recent commits (helper)
   */
  private async getRecentCommits() {
    try {
      return await this.githubMonitor.getLatestCommits(5);
    } catch (error) {
      return [];
    }
  }

  /**
   * Manual repair trigger
   */
  async triggerRepair(actionId: string): Promise<RepairResult> {
    const latestDiagnosis = this.diagnosticReports[0];
    
    if (!latestDiagnosis) {
      throw new Error('No diagnostic report available');
    }

    const action = latestDiagnosis.suggestedActions.find(a => a.id === actionId);
    
    if (!action) {
      throw new Error(`Action not found: ${actionId}`);
    }

    return await this.repairExecutor.executeRepair(action);
  }

  /**
   * Get current status
   */
  getStatus(): MonitoringStatus {
    return {
      isActive: this.isActive,
      githubConnected: true, // Simplified
      healthMonitoring: this.isActive,
      autoRepairEnabled: this.config.autoRepairEnabled,
      lastCheck: new Date().toISOString(),
      diagnosticReports: this.diagnosticReports.slice(0, 10),
      repairHistory: this.repairExecutor.getHistory().repairs.slice(0, 10),
    };
  }

  /**
   * Get latest diagnosis
   */
  getLatestDiagnosis(): DiagnosisReport | null {
    return this.diagnosticReports[0] || null;
  }

  /**
   * Force health check
   */
  async forceHealthCheck() {
    return await this.healthMonitor.checkNow();
  }
}
