/**
 * Custom hook for simulating live data updates
 * Makes the dashboard feel dynamic and real-time
 */

import { useState, useEffect, useCallback } from 'react';
import type { TimelineEvent, ProviderStatus } from '../types/workflow';

export const useLiveData = () => {
  const [liveTimestamp, setLiveTimestamp] = useState(new Date());
  const [activityPulse, setActivityPulse] = useState(false);

  // Update timestamp every second for relative time display
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTimestamp(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Activity pulse animation
  useEffect(() => {
    const interval = setInterval(() => {
      setActivityPulse(prev => !prev);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Format relative time (e.g., "2s ago", "1m ago")
  const getRelativeTime = useCallback((timestamp: string) => {
    const now = liveTimestamp.getTime();
    const past = new Date(timestamp).getTime();
    const diff = Math.floor((now - past) / 1000);

    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  }, [liveTimestamp]);

  return {
    liveTimestamp,
    activityPulse,
    getRelativeTime
  };
};

export const useLiveProviderStatus = (initialProviders: ProviderStatus[]) => {
  const [providers, setProviders] = useState(initialProviders);

  useEffect(() => {
    // Simulate real-time status updates every 3-8 seconds
    const interval = setInterval(() => {
      setProviders(prev => prev.map(provider => {
        const now = new Date();
        const randomDelay = Math.floor(Math.random() * 100);
        
        // Occasionally change failure count
        const shouldFluctuate = Math.random() > 0.7;
        const newFailures = shouldFluctuate 
          ? Math.max(0, provider.failures + (Math.random() > 0.5 ? 1 : -1))
          : provider.failures;

        // Update circuit state based on failures
        let newCircuitState = provider.circuitState;
        if (newFailures >= 3 && provider.circuitState === 'closed') {
          newCircuitState = 'open';
        } else if (newFailures === 0 && provider.circuitState === 'open') {
          newCircuitState = 'closed';
        }

        return {
          ...provider,
          failures: newFailures,
          circuitState: newCircuitState,
          status: newFailures >= 3 ? 'degraded' : newFailures > 0 ? 'degraded' : 'healthy',
          lastCheck: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${(now.getSeconds() + randomDelay).toString().padStart(2, '0')}`
        };
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return providers;
};

export const useLiveTimeline = (initialTimeline: TimelineEvent[]) => {
  const [timeline, setTimeline] = useState(initialTimeline);

  useEffect(() => {
    // Add new events periodically to show ongoing activity
    const interval = setInterval(() => {
      const eventTypes = [
        { type: 'health_check', message: 'Health check passed', icon: '✓' },
        { type: 'metric_update', message: 'Performance metrics collected', icon: '📊' },
        { type: 'cache_refresh', message: 'Cache refreshed successfully', icon: '🔄' },
      ];

      const randomEvent = eventTypes[Math.floor(Math.random() * eventTypes.length)];
      
      setTimeline(prev => [
        {
          id: `evt_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: randomEvent.type as any,
          message: randomEvent.message,
          stepId: 1,
          details: { automated: true }
        },
        ...prev.slice(0, 19) // Keep last 20 events
      ]);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return timeline;
};

export const useLiveAIDecisions = (initialDecisions: any[]) => {
  const [decisions, setDecisions] = useState(initialDecisions);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    // Simulate AI constantly analyzing the system
    const interval = setInterval(() => {
      setIsAnalyzing(true);
      
      setTimeout(() => {
        const now = new Date();
        const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds()}`;
        
        const analysisTypes = [
          {
            trigger: 'GitHub repo scan: Analyzing commit patterns',
            analysis: `Scanned ${Math.floor(Math.random() * 50 + 10)} recent commits. Detected ${Math.floor(Math.random() * 3)} potential regression patterns. Code complexity metrics within acceptable range. No critical security vulnerabilities found in latest push.`,
            riskLevel: 'LOW',
            decision: 'MONITOR and continue surveillance',
            actionTaken: 'Updated baseline performance metrics. Adjusted anomaly detection thresholds based on recent patterns.',
            explanation: 'AI agent continuously monitors repository health, analyzing commit patterns, code complexity, and deployment frequency to predict potential issues before they occur in production.'
          },
          {
            trigger: 'Backend health metrics deviation detected',
            analysis: `Response time increased by ${Math.floor(Math.random() * 15 + 5)}% over baseline. Memory usage at ${Math.floor(Math.random() * 30 + 60)}%. CPU utilization normal. Database query latency shows slight degradation (avg ${Math.floor(Math.random() * 50 + 150)}ms vs baseline ${Math.floor(Math.random() * 30 + 120)}ms).`,
            riskLevel: 'LOW',
            decision: 'PREEMPTIVE cache optimization',
            actionTaken: 'Triggered cache warming sequence. Increased connection pool size by 20%. Scheduled query optimization review.',
            explanation: 'Predictive AI identifies performance degradation trends before they impact users. Proactive optimizations maintain system stability and prevent cascading failures.'
          },
          {
            trigger: 'API endpoint pattern analysis complete',
            analysis: `Analyzed ${Math.floor(Math.random() * 10000 + 5000)} API requests in the last 5 minutes. Success rate: ${(Math.random() * 2 + 98).toFixed(1)}%. Average response time: ${Math.floor(Math.random() * 50 + 100)}ms. Identified ${Math.floor(Math.random() * 3)} slow endpoints requiring optimization.`,
            riskLevel: 'LOW',
            decision: 'OPTIMIZE slow endpoints',
            actionTaken: 'Added caching layer to frequently accessed endpoints. Implemented request batching for database queries.',
            explanation: 'Real-time traffic analysis enables the AI to identify bottlenecks and apply optimizations automatically, ensuring consistent performance under varying load conditions.'
          },
          {
            trigger: 'External service dependency check',
            analysis: `Stripe API: 99.2% uptime (last hour). PayPal API: 100% uptime. Database connections: ${Math.floor(Math.random() * 20 + 80)}/100 used. Redis cache hit rate: ${(Math.random() * 5 + 94).toFixed(1)}%. All circuit breakers functioning normally.`,
            riskLevel: 'LOW',
            decision: 'MAINTAIN current configuration',
            actionTaken: 'Verified all fallback systems operational. Refreshed API tokens. Updated health check intervals based on provider SLA patterns.',
            explanation: 'Continuous monitoring of all external dependencies ensures that failover mechanisms are always ready. The AI maintains optimal configurations based on real-time reliability data.'
          },
          {
            trigger: 'Anomaly detection: Unusual request pattern',
            analysis: `Detected ${Math.floor(Math.random() * 100 + 50)} requests from ${Math.floor(Math.random() * 5 + 2)} IP addresses in rapid succession. Pattern matches rate-limiting threshold. No malicious signatures found. Likely automated testing or CI/CD pipeline activity.`,
            riskLevel: 'MEDIUM',
            decision: 'ADAPTIVE rate limiting enabled',
            actionTaken: 'Applied graduated rate limits. Whitelisted legitimate CI/CD IP ranges. Enhanced monitoring for suspicious patterns.',
            explanation: 'AI-powered threat detection distinguishes between legitimate automated traffic and potential attacks, applying appropriate safeguards without disrupting normal operations.'
          },
          {
            trigger: 'Performance prediction model updated',
            analysis: `Machine learning model retrained on ${Math.floor(Math.random() * 500 + 1000)} new data points. Prediction accuracy improved to ${(Math.random() * 3 + 94).toFixed(1)}%. Updated failure probability matrices for all critical paths. Identified ${Math.floor(Math.random() * 2 + 1)} new optimization opportunities.`,
            riskLevel: 'LOW',
            decision: 'DEPLOY updated prediction model',
            actionTaken: 'Rolled out new ML model to production. Updated alerting thresholds. Scheduled retraining in 24 hours.',
            explanation: 'Self-improving AI continuously learns from system behavior, enhancing its ability to predict and prevent failures with each passing hour.'
          }
        ];

        const randomAnalysis = analysisTypes[Math.floor(Math.random() * analysisTypes.length)];
        
        const newDecision = {
          id: `ai_${Date.now()}`,
          timestamp,
          ...randomAnalysis
        };

        setDecisions(prev => [newDecision, ...prev.slice(0, 9)]); // Keep last 10 decisions
        setIsAnalyzing(false);
      }, 2000); // Show "analyzing" state for 2 seconds
      
    }, 10000); // New analysis every 10 seconds

    return () => clearInterval(interval);
  }, []);

  return { decisions, isAnalyzing };
};
