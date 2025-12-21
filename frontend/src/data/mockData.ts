import type { WorkflowState, TimelineEvent, AIDecision, ProviderStatus } from '../types/workflow';

export const mockWorkflowState: WorkflowState = {
  workflowName: 'ProcessPayment',
  executionId: 'exec_2024_12_19_a7f3c',
  status: 'recovered',
  startTime: '2024-12-19T10:45:00Z',
  endTime: '2024-12-19T10:45:18Z',
  duration: 18000,
  currentStep: 5,
  steps: [
    {
      id: 1,
      name: 'ValidateInput',
      status: 'success',
      duration: 1200,
      attempts: 1,
      input: { amount: 249.99, currency: 'USD', customer: 'cust_abc123' },
      output: { validated: true, normalizedAmount: 249.99 }
    },
    {
      id: 2,
      name: 'ChargeCard',
      status: 'recovered',
      duration: 8500,
      attempts: 2,
      provider: 'PayPal',
      input: { amount: 249.99, paymentMethod: 'card_xyz789' },
      output: { transactionId: 'txn_paypal_456', charged: true },
      error: {
        message: 'Stripe payment gateway timeout',
        code: 'GATEWAY_TIMEOUT',
        stack: 'Error: Gateway timeout after 5000ms\n  at StripeClient.charge (stripe.ts:45)'
      }
    },
    {
      id: 3,
      name: 'SendReceipt',
      status: 'success',
      duration: 2100,
      attempts: 1,
      input: { email: 'customer@example.com', transactionId: 'txn_paypal_456' },
      output: { emailSent: true, messageId: 'msg_789' }
    },
    {
      id: 4,
      name: 'UpdateDatabase',
      status: 'success',
      duration: 1500,
      attempts: 1,
      input: { orderId: 'order_123', status: 'completed' },
      output: { updated: true, recordId: 'rec_456' }
    },
    {
      id: 5,
      name: 'NotifyUser',
      status: 'success',
      duration: 1800,
      attempts: 1,
      input: { userId: 'user_123', event: 'payment_completed' },
      output: { notified: true, channel: 'push' }
    }
  ]
};

export const mockTimeline: TimelineEvent[] = [
  {
    id: 'evt_1',
    timestamp: '10:45:00.123',
    type: 'step_started',
    stepId: 1,
    stepName: 'ValidateInput',
    message: 'Started input validation'
  },
  {
    id: 'evt_2',
    timestamp: '10:45:01.323',
    type: 'step_completed',
    stepId: 1,
    stepName: 'ValidateInput',
    message: 'Input validation completed successfully',
    details: { validated: true }
  },
  {
    id: 'evt_3',
    timestamp: '10:45:01.450',
    type: 'step_started',
    stepId: 2,
    stepName: 'ChargeCard',
    message: 'Attempting payment with Stripe',
    provider: 'Stripe'
  },
  {
    id: 'evt_4',
    timestamp: '10:45:06.500',
    type: 'step_failed',
    stepId: 2,
    stepName: 'ChargeCard',
    message: 'Payment failed: Stripe gateway timeout',
    provider: 'Stripe',
    details: { error: 'GATEWAY_TIMEOUT', attempt: 1 }
  },
  {
    id: 'evt_5',
    timestamp: '10:45:06.650',
    type: 'ai_decision',
    message: 'AI Risk Assessment: Transaction amount $249.99 exceeds $50 threshold - classified as MEDIUM RISK',
    details: { riskLevel: 'MEDIUM', amount: 249.99, threshold: 50 }
  },
  {
    id: 'evt_6',
    timestamp: '10:45:06.800',
    type: 'recovery_initiated',
    stepId: 2,
    message: 'Auto-recovery initiated - switching provider',
    details: { strategy: 'provider_failover' }
  },
  {
    id: 'evt_7',
    timestamp: '10:45:07.000',
    type: 'provider_switched',
    message: 'Provider switched: Stripe → PayPal',
    details: { from: 'Stripe', to: 'PayPal', reason: 'Gateway timeout' }
  },
  {
    id: 'evt_8',
    timestamp: '10:45:07.200',
    type: 'step_started',
    stepId: 2,
    stepName: 'ChargeCard',
    message: 'Retrying payment with PayPal (attempt 2)',
    provider: 'PayPal'
  },
  {
    id: 'evt_9',
    timestamp: '10:45:09.950',
    type: 'recovery_completed',
    stepId: 2,
    stepName: 'ChargeCard',
    message: 'Payment successful with PayPal - recovery complete',
    provider: 'PayPal',
    details: { transactionId: 'txn_paypal_456' }
  },
  {
    id: 'evt_10',
    timestamp: '10:45:10.100',
    type: 'step_started',
    stepId: 3,
    stepName: 'SendReceipt',
    message: 'Sending payment receipt'
  },
  {
    id: 'evt_11',
    timestamp: '10:45:12.200',
    type: 'step_completed',
    stepId: 3,
    stepName: 'SendReceipt',
    message: 'Receipt sent successfully',
    details: { emailSent: true }
  },
  {
    id: 'evt_12',
    timestamp: '10:45:12.350',
    type: 'step_started',
    stepId: 4,
    stepName: 'UpdateDatabase',
    message: 'Updating order database'
  },
  {
    id: 'evt_13',
    timestamp: '10:45:13.850',
    type: 'step_completed',
    stepId: 4,
    stepName: 'UpdateDatabase',
    message: 'Database updated successfully'
  },
  {
    id: 'evt_14',
    timestamp: '10:45:14.000',
    type: 'step_started',
    stepId: 5,
    stepName: 'NotifyUser',
    message: 'Sending user notification'
  },
  {
    id: 'evt_15',
    timestamp: '10:45:15.800',
    type: 'step_completed',
    stepId: 5,
    stepName: 'NotifyUser',
    message: 'User notified successfully'
  }
];

export const mockAIDecisions: AIDecision[] = [
  {
    id: 'ai_1',
    timestamp: '10:45:06.650',
    trigger: 'Step failure detected: ChargeCard (Stripe gateway timeout)',
    analysis: 'Gateway timeout occurred after 5000ms. Historical data shows Stripe has 15% failure rate in last hour. Transaction amount $249.99 exceeds standard threshold but is within acceptable range for automated recovery.',
    riskLevel: 'MEDIUM',
    decision: 'AUTO_RECOVER with provider failover',
    actionTaken: 'Switched payment provider from Stripe to PayPal and initiated retry',
    explanation: 'The system determined that a gateway timeout is typically transient and can be resolved by switching to an alternative payment provider. Given the medium transaction value and the availability of PayPal as a healthy backup provider, automatic recovery was authorized without human intervention. Circuit breaker opened for Stripe to prevent additional failures.'
  }
];

export const mockProviderStatus: ProviderStatus[] = [
  {
    name: 'PayPal',
    status: 'healthy',
    failures: 0,
    circuitState: 'closed',
    lastCheck: '10:45:16'
  },
  {
    name: 'Stripe',
    status: 'degraded',
    failures: 3,
    circuitState: 'open',
    lastCheck: '10:45:06'
  }
];
