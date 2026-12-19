/**
 * ABES Cloud Rate Card & Roll-Number Personal Variant Configuration
 * Student: Swarit Sahu | Roll No: 2500321530205 | Section: AIML-B
 * Problem 2: CloudWise — Service-Model and Cost Advisor
 */

export const STUDENT_PROFILE = {
  studentName: 'Swarit Sahu',
  rollNo: '2500321530205',
  section: 'AIML-B',
  problem: 'Problem 2: CloudWise',
  problemShort: 'cloudwise',
  variantSuffix: '05',
  variantNumeric: 5,
};

// Personal variant parameters deterministically derived from last two digits ("05")
const V = STUDENT_PROFILE.variantNumeric;

export const PERSONAL_VARIANT = {
  suffix: '05',
  formulaNotes: {
    baselineVcpu: '2 + (05 % 3) = 4 vCPUs',
    baselineRamGb: '8 + (05 % 3) * 4 = 16 GB',
    baselineStorageGb: '50 + (05 * 10) = 100 GB',
    baselineBandwidthGb: '200 + (05 * 10) = 250 GB/mo',
    baselineUsers: '500 + (05 * 50) = 750 users',
    peakSpikeMultiplier: '2.0 + (05 * 0.1) = 2.5x peak burst',
  },
  defaults: {
    vcpu: 2 + (V % 3), // 4
    ramGb: 8 + (V % 3) * 4, // 16
    storageGb: 50 + V * 10, // 100
    bandwidthGb: 200 + V * 10, // 250
    activeHoursPerDay: 16,
    seatCount: 40 + V * 4, // 60 seats for departmental SaaS comparison
    baseRps: 35 + V * 3, // 50 RPS baseline
    peakMultiplier: Number((2.0 + V * 0.1).toFixed(1)), // 2.5x
    minInstances: 2,
    maxInstances: 8,
    scaleOutThresholdPct: 70,
    scaleInThresholdPct: 30,
  },
};

// Fictional "ABES Cloud" Rate Card (USD primary + INR equivalent @ 84 INR/USD)
export const ABES_RATE_CARD = {
  providerName: 'ABES Cloud Services',
  region: 'abes-ghaziabad-north-1',
  inrPerUsd: 84,
  opsEngineerHourlyUsd: 15,
  iaas: {
    serviceName: 'ABES Compute Engine (IaaS)',
    vcpuPerHourUsd: 0.042,
    ramGbPerHourUsd: 0.006,
    blockStorageGbMonthUsd: 0.10,
    egressGbUsd: 0.08,
    loadBalancerMonthUsd: 12.0,
    opsHoursPerMonth: 16, // OS patching, firewall, manual scaling, backup scripts
  },
  paas: {
    serviceName: 'ABES App Engine (PaaS)',
    vcpuPerHourUsd: 0.058,
    ramGbPerHourUsd: 0.008,
    managedDbBaseMonthUsd: 15.0,
    storageGbMonthUsd: 0.14,
    egressGbUsd: 0.07,
    opsHoursPerMonth: 4, // Runtime & OS managed by ABES Cloud; only app deploy needed
  },
  saas: {
    serviceName: 'ABES Campus Suite (SaaS)',
    perSeatMonthUsd: 3.5,
    includedStoragePerSeatGb: 2,
    extraStorageGbMonthUsd: 0.12,
    opsHoursPerMonth: 0.5, // Only tenant admin & RBAC configuration
  },
  onPremises: {
    serviceName: 'On-Premises Server Room (CapEx Baseline)',
    hardwareCapexPer2VcpuUsd: 1800, // Amortized over 36 months
    amortizationMonths: 36,
    powerCoolingPerMonthUsd: 85,
    leasedLineBandwidthMonthUsd: 110,
    storageTbCapexUsd: 240, // Amortized over 36 months
    opsHoursPerMonth: 28, // Hardware + OS + networking maintenance
  },
  autoScalerNode: {
    instanceType: 'abes.c2.medium',
    vcpu: 2,
    ramGb: 4,
    hourlyCostUsd: 0.098,
    maxRpsPerInstance: 50,
  },
};

export const EVALUATOR_SEED_ACCOUNT = {
  name: 'Hackathon Evaluator',
  email: 'evaluator@abescloud.edu',
  password: 'Eval@Cloud2026!',
  role: 'evaluator',
};
