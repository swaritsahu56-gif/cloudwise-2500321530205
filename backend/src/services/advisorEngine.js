import { ABES_RATE_CARD, PERSONAL_VARIANT } from '../config/abesCloudConfig.js';

const HOURS_PER_MONTH = 730;
const DAYS_PER_MONTH = 30;

function clamp(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

/**
 * Recommends a Cloud Service Model (IaaS / PaaS / SaaS) and Deployment Model
 * (Public / Private / Hybrid / Community) based on workload characteristics.
 */
export function recommendArchitecture(rawInput = {}) {
  const workloadType = rawInput.workloadType || 'custom_web_api';
  const opsExpertise = rawInput.opsExpertise || 'medium';
  const controlNeed = rawInput.controlNeed || 'medium';
  const complianceLevel = rawInput.complianceLevel || 'campus_internal';
  const trafficPattern = rawInput.trafficPattern || 'bursty';
  const existingInfra = rawInput.existingInfra || 'none';
  const collaborationScope = rawInput.collaborationScope || 'single_org';
  const timeToMarket = rawInput.timeToMarket || 'fast';

  const serviceScores = { IaaS: 20, PaaS: 25, SaaS: 15 };
  const serviceReasons = { IaaS: [], PaaS: [], SaaS: [] };

  // Workload type scoring
  if (workloadType === 'productivity_suite') {
    serviceScores.SaaS += 45;
    serviceReasons.SaaS.push('Standardized collaboration/CRM/LMS workflows map directly to turnkey SaaS.');
  } else if (workloadType === 'custom_web_api') {
    serviceScores.PaaS += 40;
    serviceScores.IaaS += 15;
    serviceReasons.PaaS.push('Custom web apps and REST APIs deploy fastest on managed PaaS runtimes.');
  } else if (workloadType === 'legacy_or_gpu') {
    serviceScores.IaaS += 45;
    serviceScores.PaaS += 10;
    serviceReasons.IaaS.push('Legacy lift-and-shift, custom OS kernels, or GPU VMs require direct IaaS control.');
  } else if (workloadType === 'microservices') {
    serviceScores.PaaS += 35;
    serviceScores.IaaS += 25;
    serviceReasons.PaaS.push('Containerized services benefit from managed orchestration and automated scaling.');
  }

  // Operations expertise scoring
  if (opsExpertise === 'low') {
    serviceScores.SaaS += 25;
    serviceScores.PaaS += 20;
    serviceScores.IaaS -= 10;
    serviceReasons.SaaS.push('Low DevOps capacity favors zero-ops software consumption.');
    serviceReasons.PaaS.push('Minimal infra team benefits from provider-managed OS patching and runtime.');
  } else if (opsExpertise === 'medium') {
    serviceScores.PaaS += 25;
    serviceScores.IaaS += 10;
    serviceReasons.PaaS.push('Application developers can focus on code without managing hypervisors or OS.');
  } else if (opsExpertise === 'high') {
    serviceScores.IaaS += 25;
    serviceScores.PaaS += 10;
    serviceReasons.IaaS.push('Experienced SRE/SysAdmin team can optimize raw VMs, kernels, and networking.');
  }

  // Control & customization need
  if (controlNeed === 'low') {
    serviceScores.SaaS += 25;
    serviceReasons.SaaS.push('Configuration via UI/RBAC meets requirements without custom source code.');
  } else if (controlNeed === 'medium') {
    serviceScores.PaaS += 20;
    serviceReasons.PaaS.push('Full control over app code and environment variables with managed platform.');
  } else if (controlNeed === 'high') {
    serviceScores.IaaS += 30;
    serviceScores.SaaS -= 15;
    serviceReasons.IaaS.push('Strict OS, root access, custom firewall, and storage control require IaaS.');
  }

  // Time to market
  if (timeToMarket === 'immediate') {
    serviceScores.SaaS += 20;
    serviceScores.PaaS += 10;
    serviceReasons.SaaS.push('Immediate go-live favors ready-to-use multi-tenant SaaS.');
  } else if (timeToMarket === 'fast') {
    serviceScores.PaaS += 15;
    serviceReasons.PaaS.push('Rapid CI/CD push-to-deploy accelerates delivery.');
  }

  // Normalize service scores to 0..100
  const maxService = Math.max(...Object.values(serviceScores), 1);
  const normalizedServiceScores = Object.fromEntries(
    Object.entries(serviceScores).map(([k, v]) => [k, Math.max(5, Math.min(99, Math.round((v / maxService) * 95)))])
  );
  const recommendedServiceModel = Object.entries(serviceScores).sort((a, b) => b[1] - a[1])[0][0];

  // Deployment model scoring (Public, Private, Hybrid, Community)
  const deploymentScores = { Public: 30, Private: 15, Hybrid: 15, Community: 10 };
  const deploymentReasons = { Public: [], Private: [], Hybrid: [], Community: [] };

  if (complianceLevel === 'public_general') {
    deploymentScores.Public += 45;
    deploymentReasons.Public.push('General workloads maximize cost efficiency and elasticity on Public Cloud.');
  } else if (complianceLevel === 'campus_internal') {
    deploymentScores.Public += 20;
    deploymentScores.Community += 35;
    deploymentScores.Hybrid += 20;
    deploymentReasons.Community.push('Shared ABES academic/consortium governance aligns well with Community Cloud.');
    deploymentReasons.Public.push('Encrypted public cloud tiers remain viable with proper IAM isolation.');
  } else if (complianceLevel === 'strict_regulated') {
    deploymentScores.Private += 45;
    deploymentScores.Hybrid += 30;
    deploymentScores.Public -= 15;
    deploymentReasons.Private.push('Strict data residency and single-tenant isolation mandate Private Cloud.');
  }

  if (existingInfra === 'partial_on_prem') {
    deploymentScores.Hybrid += 40;
    deploymentScores.Private += 15;
    deploymentReasons.Hybrid.push('Existing on-prem servers burst seamlessly to Public Cloud in a Hybrid topology.');
  }

  if (collaborationScope === 'university_consortium') {
    deploymentScores.Community += 45;
    deploymentReasons.Community.push('Multi-department or inter-college shared standards suit Community Cloud.');
  }

  if (trafficPattern === 'bursty' || trafficPattern === 'seasonal') {
    deploymentScores.Public += 25;
    deploymentScores.Hybrid += 15;
    deploymentReasons.Public.push('Massive resource pooling absorbs exam-day or hackathon spikes without CapEx.');
  } else if (trafficPattern === 'steady') {
    deploymentScores.Private += 15;
  }

  const maxDeploy = Math.max(...Object.values(deploymentScores), 1);
  const normalizedDeploymentScores = Object.fromEntries(
    Object.entries(deploymentScores).map(([k, v]) => [k, Math.max(5, Math.min(99, Math.round((v / maxDeploy) * 95)))])
  );
  const recommendedDeploymentModel = Object.entries(deploymentScores).sort((a, b) => b[1] - a[1])[0][0];

  const sharedResponsibility = {
    IaaS: {
      customerManages: ['Applications', 'Data', 'Runtime', 'Middleware', 'Guest OS & Patching'],
      providerManages: ['Virtualization', 'Physical Servers', 'Storage Hardware', 'Data Center Networking'],
    },
    PaaS: {
      customerManages: ['Applications', 'Data & Schemas', 'Access Policies'],
      providerManages: ['Runtime & Scaling', 'Middleware', 'Guest OS', 'Virtualization', 'Servers & Network'],
    },
    SaaS: {
      customerManages: ['User Accounts (RBAC)', 'Tenant Data & Classification'],
      providerManages: ['Application Code', 'Data Storage Engine', 'Runtime', 'OS', 'Virtualization', 'Physical Infra'],
    },
  }[recommendedServiceModel];

  const nistCharacteristics = [
    {
      name: 'On-Demand Self-Service',
      relevance: recommendedServiceModel === 'SaaS' ? 'Instant tenant & seat provisioning' : 'Automated API/console provisioning in seconds',
      fitScore: 95,
    },
    {
      name: 'Broad Network Access',
      relevance: 'HTTPS REST endpoints and responsive console reachable across campus & mobile devices',
      fitScore: 92,
    },
    {
      name: 'Resource Pooling',
      relevance: recommendedDeploymentModel === 'Private' ? 'Dedicated single-tenant cluster pool' : 'Multi-tenant shared ABES Cloud pool',
      fitScore: recommendedDeploymentModel === 'Private' ? 78 : 96,
    },
    {
      name: 'Rapid Elasticity',
      relevance: trafficPattern === 'bursty' || trafficPattern === 'seasonal' ? 'Critical — handles sudden peak demand without over-buying' : 'Moderate — scales with gradual growth',
      fitScore: trafficPattern === 'bursty' || trafficPattern === 'seasonal' ? 98 : 80,
    },
    {
      name: 'Measured Service',
      relevance: 'Pay-per-vCPU-hour, GB-month, and active seat metering eliminates idle CapEx',
      fitScore: 94,
    },
  ];

  return {
    recommendedServiceModel,
    serviceScores: normalizedServiceScores,
    serviceRationale: serviceReasons[recommendedServiceModel],
    allServiceReasons: serviceReasons,
    recommendedDeploymentModel,
    deploymentScores: normalizedDeploymentScores,
    deploymentRationale: deploymentReasons[recommendedDeploymentModel],
    allDeploymentReasons: deploymentReasons,
    sharedResponsibility,
    nistCharacteristics,
    inputSummary: {
      workloadType,
      opsExpertise,
      controlNeed,
      complianceLevel,
      trafficPattern,
      existingInfra,
      collaborationScope,
      timeToMarket,
    },
  };
}

/**
 * Compares monthly infrastructure cost & full TCO across IaaS, PaaS, SaaS, and On-Premises
 * using the fictional ABES Cloud Rate Card.
 */
export function compareMonthlyCosts(rawInput = {}) {
  const def = PERSONAL_VARIANT.defaults;
  const vcpu = clamp(rawInput.vcpu, 1, 128, def.vcpu);
  const ramGb = clamp(rawInput.ramGb, 1, 512, def.ramGb);
  const storageGb = clamp(rawInput.storageGb, 10, 50000, def.storageGb);
  const bandwidthGb = clamp(rawInput.bandwidthGb, 10, 50000, def.bandwidthGb);
  const activeHoursPerDay = clamp(rawInput.activeHoursPerDay, 1, 24, def.activeHoursPerDay);
  const seatCount = clamp(rawInput.seatCount, 1, 5000, def.seatCount);

  const activeHoursPerMonth = activeHoursPerDay * DAYS_PER_MONTH;
  const r = ABES_RATE_CARD;

  // 1. IaaS breakdown
  const iaasCompute = vcpu * r.iaas.vcpuPerHourUsd * activeHoursPerMonth;
  const iaasMemory = ramGb * r.iaas.ramGbPerHourUsd * activeHoursPerMonth;
  const iaasStorage = storageGb * r.iaas.blockStorageGbMonthUsd;
  const iaasNetwork = bandwidthGb * r.iaas.egressGbUsd + r.iaas.loadBalancerMonthUsd;
  const iaasInfraTotal = iaasCompute + iaasMemory + iaasStorage + iaasNetwork;
  const iaasOpsCost = r.iaas.opsHoursPerMonth * r.opsEngineerHourlyUsd;
  const iaasTco = iaasInfraTotal + iaasOpsCost;

  // 2. PaaS breakdown
  const paasCompute = vcpu * r.paas.vcpuPerHourUsd * activeHoursPerMonth;
  const paasMemory = ramGb * r.paas.ramGbPerHourUsd * activeHoursPerMonth;
  const paasStorage = storageGb * r.paas.storageGbMonthUsd + r.paas.managedDbBaseMonthUsd;
  const paasNetwork = bandwidthGb * r.paas.egressGbUsd;
  const paasInfraTotal = paasCompute + paasMemory + paasStorage + paasNetwork;
  const paasOpsCost = r.paas.opsHoursPerMonth * r.opsEngineerHourlyUsd;
  const paasTco = paasInfraTotal + paasOpsCost;

  // 3. SaaS breakdown
  const saasLicensing = seatCount * r.saas.perSeatMonthUsd;
  const includedStorage = seatCount * r.saas.includedStoragePerSeatGb;
  const extraStorageGb = Math.max(0, storageGb - includedStorage);
  const saasExtraStorage = extraStorageGb * r.saas.extraStorageGbMonthUsd;
  const saasInfraTotal = saasLicensing + saasExtraStorage;
  const saasOpsCost = r.saas.opsHoursPerMonth * r.opsEngineerHourlyUsd;
  const saasTco = saasInfraTotal + saasOpsCost;

  // 4. On-Premises CapEx vs OpEx baseline
  const serverNodes = Math.max(1, Math.ceil(vcpu / 2));
  const hardwareCapexUpfront = serverNodes * r.onPremises.hardwareCapexPer2VcpuUsd + Math.ceil(storageGb / 1000) * r.onPremises.storageTbCapexUsd;
  const onPremHardwareAmortized = hardwareCapexUpfront / r.onPremises.amortizationMonths;
  const onPremFacility = r.onPremises.powerCoolingPerMonthUsd + r.onPremises.leasedLineBandwidthMonthUsd;
  const onPremInfraTotal = onPremHardwareAmortized + onPremFacility;
  const onPremOpsCost = r.onPremises.opsHoursPerMonth * r.opsEngineerHourlyUsd;
  const onPremTco = onPremInfraTotal + onPremOpsCost;

  // Always-on (24h/day) comparison to highlight Elasticity savings on IaaS/PaaS
  const alwaysOnRatio = HOURS_PER_MONTH / activeHoursPerMonth;
  const iaasAlwaysOnMonthly = (iaasCompute + iaasMemory) * alwaysOnRatio + iaasStorage + iaasNetwork;
  const elasticitySavingsUsd = Math.max(0, iaasAlwaysOnMonthly - iaasInfraTotal);

  const models = [
    {
      model: 'IaaS',
      serviceName: r.iaas.serviceName,
      billingType: 'OpEx (Metered)',
      infraMonthlyUsd: round2(iaasInfraTotal),
      opsMonthlyUsd: round2(iaasOpsCost),
      tcoMonthlyUsd: round2(iaasTco),
      annualTcoUsd: round2(iaasTco * 12),
      breakdown: {
        computeUsd: round2(iaasCompute + iaasMemory),
        storageUsd: round2(iaasStorage),
        networkUsd: round2(iaasNetwork),
        managedOrLicenseUsd: 0,
        opsLaborUsd: round2(iaasOpsCost),
      },
    },
    {
      model: 'PaaS',
      serviceName: r.paas.serviceName,
      billingType: 'OpEx (Managed)',
      infraMonthlyUsd: round2(paasInfraTotal),
      opsMonthlyUsd: round2(paasOpsCost),
      tcoMonthlyUsd: round2(paasTco),
      annualTcoUsd: round2(paasTco * 12),
      breakdown: {
        computeUsd: round2(paasCompute + paasMemory),
        storageUsd: round2(paasStorage),
        networkUsd: round2(paasNetwork),
        managedOrLicenseUsd: r.paas.managedDbBaseMonthUsd,
        opsLaborUsd: round2(paasOpsCost),
      },
    },
    {
      model: 'SaaS',
      serviceName: r.saas.serviceName,
      billingType: 'OpEx (Per-Seat)',
      infraMonthlyUsd: round2(saasInfraTotal),
      opsMonthlyUsd: round2(saasOpsCost),
      tcoMonthlyUsd: round2(saasTco),
      annualTcoUsd: round2(saasTco * 12),
      breakdown: {
        computeUsd: 0,
        storageUsd: round2(saasExtraStorage),
        networkUsd: 0,
        managedOrLicenseUsd: round2(saasLicensing),
        opsLaborUsd: round2(saasOpsCost),
      },
    },
    {
      model: 'On-Premises',
      serviceName: r.onPremises.serviceName,
      billingType: 'CapEx + Maintenance',
      infraMonthlyUsd: round2(onPremInfraTotal),
      opsMonthlyUsd: round2(onPremOpsCost),
      tcoMonthlyUsd: round2(onPremTco),
      annualTcoUsd: round2(hardwareCapexUpfront + (onPremFacility + onPremOpsCost) * 12),
      upfrontCapexUsd: round2(hardwareCapexUpfront),
      breakdown: {
        computeUsd: round2(onPremHardwareAmortized),
        storageUsd: 0,
        networkUsd: round2(onPremFacility),
        managedOrLicenseUsd: 0,
        opsLaborUsd: round2(onPremOpsCost),
      },
    },
  ];

  const cheapestInfra = [...models].sort((a, b) => a.infraMonthlyUsd - b.infraMonthlyUsd)[0].model;
  const bestTco = [...models].sort((a, b) => a.tcoMonthlyUsd - b.tcoMonthlyUsd)[0].model;

  // 12-Month cumulative cash outflow (shows Month 0 CapEx spike vs Cloud OpEx)
  const cumulativeCashFlow12Months = Array.from({ length: 13 }, (_, month) => ({
    month,
    label: month === 0 ? 'Day 1' : `M${month}`,
    iaasUsd: round2(iaasTco * month),
    paasUsd: round2(paasTco * month),
    saasUsd: round2(saasTco * month),
    onPremUsd: round2(hardwareCapexUpfront + (onPremFacility + onPremOpsCost) * month),
  }));

  return {
    inputs: {
      vcpu,
      ramGb,
      storageGb,
      bandwidthGb,
      activeHoursPerDay,
      activeHoursPerMonth,
      seatCount,
    },
    inrPerUsd: r.inrPerUsd,
    cheapestInfraModel: cheapestInfra,
    bestTcoModel: bestTco,
    elasticitySavingsMonthlyUsd: round2(elasticitySavingsUsd),
    models,
    cumulativeCashFlow12Months,
  };
}

/**
 * Generates an hourly 24-hour demand curve based on preset profile and roll-number variant defaults.
 */
function buildDemandProfile(profile, baseRps, peakMultiplier) {
  // Normalized shape factors [0..1] for hours 00..23
  const shapes = {
    abes_exam_portal: [
      0.18, 0.14, 0.12, 0.12, 0.15, 0.22,
      0.38, 0.62, 0.88, 1.00, 0.94, 0.82,
      0.70, 0.66, 0.72, 0.68, 0.60, 0.56,
      0.64, 0.78, 0.95, 0.92, 0.55, 0.30,
    ],
    steady_business: [
      0.15, 0.15, 0.14, 0.14, 0.16, 0.22,
      0.35, 0.58, 0.82, 0.92, 0.96, 0.95,
      0.86, 0.92, 0.95, 0.92, 0.84, 0.64,
      0.40, 0.30, 0.24, 0.20, 0.18, 0.16,
    ],
    hackathon_burst: [
      0.20, 0.18, 0.16, 0.16, 0.18, 0.20,
      0.28, 0.35, 0.50, 0.98, 1.00, 0.75,
      0.45, 0.40, 0.42, 0.48, 0.55, 0.60,
      0.72, 0.88, 0.96, 0.82, 0.48, 0.28,
    ],
  };
  const curve = shapes[profile] || shapes.abes_exam_portal;
  const peakRps = baseRps * peakMultiplier;
  return curve.map((factor) => Math.max(5, Math.round(baseRps * 0.4 + factor * (peakRps - baseRps * 0.4))));
}

/**
 * Simulates 24-hour Elastic Auto-Scaling vs Static Fixed Provisioning on ABES Cloud.
 */
export function simulate24HourScaling(rawInput = {}) {
  const def = PERSONAL_VARIANT.defaults;
  const profile = rawInput.profile || 'abes_exam_portal';
  const baseRps = clamp(rawInput.baseRps, 10, 1000, def.baseRps);
  const peakMultiplier = clamp(rawInput.peakMultiplier, 1.2, 6.0, def.peakMultiplier);
  const minInstances = clamp(rawInput.minInstances, 1, 20, def.minInstances);
  const maxInstances = clamp(rawInput.maxInstances, minInstances, 40, Math.max(minInstances, def.maxInstances));
  const scaleOutThresholdPct = clamp(rawInput.scaleOutThresholdPct, 40, 95, def.scaleOutThresholdPct);
  const scaleInThresholdPct = clamp(rawInput.scaleInThresholdPct, 10, scaleOutThresholdPct - 15, def.scaleInThresholdPct);

  const node = ABES_RATE_CARD.autoScalerNode;
  const customCurve = Array.isArray(rawInput.hourlyRps) && rawInput.hourlyRps.length === 24
    ? rawInput.hourlyRps.map((v) => clamp(v, 5, 5000, baseRps))
    : buildDemandProfile(profile, baseRps, peakMultiplier);

  const peakRps = Math.max(...customCurve);
  // Static provisioning sizes for peak load with safe 75% target utilization
  const staticInstances = Math.max(
    minInstances,
    Math.ceil(peakRps / (node.maxRpsPerInstance * (scaleOutThresholdPct / 100)))
  );

  let currentInstances = minInstances;
  const hourly = [];
  const events = [];
  let dailyStaticCostUsd = 0;
  let dailyElasticCostUsd = 0;
  let slaBreachHours = 0;
  let totalElasticCpu = 0;
  let totalStaticCpu = 0;

  for (let hour = 0; hour < 24; hour++) {
    const rps = customCurve[hour];
    const hourLabel = `${String(hour).padStart(2, '0')}:00`;
    const prevInstances = currentInstances;

    const currentUtilizationPct = (rps / (currentInstances * node.maxRpsPerInstance)) * 100;
    let action = 'STEADY';

    if (currentUtilizationPct > scaleOutThresholdPct) {
      const targetCapacityPerNode = node.maxRpsPerInstance * (scaleOutThresholdPct / 100);
      const needed = Math.ceil(rps / targetCapacityPerNode);
      const next = Math.min(maxInstances, Math.max(currentInstances, needed));
      if (next > currentInstances) {
        currentInstances = next;
        action = 'SCALE_OUT';
        events.push({
          hour,
          hourLabel,
          type: 'SCALE_OUT',
          from: prevInstances,
          to: currentInstances,
          reason: `Load ${rps} RPS pushed CPU to ${Math.round(currentUtilizationPct)}% (> ${scaleOutThresholdPct}%)`,
        });
      } else if (needed > maxInstances) {
        action = 'CAPACITY_CAP';
        events.push({
          hour,
          hourLabel,
          type: 'CAPACITY_CAP',
          from: prevInstances,
          to: currentInstances,
          reason: `Demand (${rps} RPS) exceeded maxInstances=${maxInstances} cap`,
        });
      }
    } else if (currentUtilizationPct < scaleInThresholdPct && currentInstances > minInstances) {
      const targetScaleInCapacity = node.maxRpsPerInstance * ((scaleOutThresholdPct - 10) / 100);
      const needed = Math.max(minInstances, Math.ceil(rps / targetScaleInCapacity));
      if (needed < currentInstances) {
        currentInstances = needed;
        action = 'SCALE_IN';
        events.push({
          hour,
          hourLabel,
          type: 'SCALE_IN',
          from: prevInstances,
          to: currentInstances,
          reason: `Load dropped to ${rps} RPS (CPU ${Math.round(currentUtilizationPct)}% < ${scaleInThresholdPct}%)`,
        });
      }
    }

    const elasticCpuPct = round2(Math.min(120, (rps / (currentInstances * node.maxRpsPerInstance)) * 100));
    const staticCpuPct = round2(Math.min(120, (rps / (staticInstances * node.maxRpsPerInstance)) * 100));
    const slaBreached = rps > currentInstances * node.maxRpsPerInstance;
    if (slaBreached) slaBreachHours += 1;

    const staticHourlyCostUsd = round2(staticInstances * node.hourlyCostUsd);
    const elasticHourlyCostUsd = round2(currentInstances * node.hourlyCostUsd);

    dailyStaticCostUsd += staticHourlyCostUsd;
    dailyElasticCostUsd += elasticHourlyCostUsd;
    totalElasticCpu += elasticCpuPct;
    totalStaticCpu += staticCpuPct;

    hourly.push({
      hour,
      hourLabel,
      rps,
      staticInstances,
      elasticInstances: currentInstances,
      staticCpuPct,
      elasticCpuPct,
      staticHourlyCostUsd,
      elasticHourlyCostUsd,
      slaBreached,
      action,
    });
  }

  const monthlyStaticCostUsd = round2(dailyStaticCostUsd * DAYS_PER_MONTH);
  const monthlyElasticCostUsd = round2(dailyElasticCostUsd * DAYS_PER_MONTH);
  const savingsUsd = round2(monthlyStaticCostUsd - monthlyElasticCostUsd);
  const savingsPct = monthlyStaticCostUsd > 0 ? round2((savingsUsd / monthlyStaticCostUsd) * 100) : 0;

  return {
    config: {
      profile,
      baseRps,
      peakMultiplier,
      minInstances,
      maxInstances,
      scaleOutThresholdPct,
      scaleInThresholdPct,
      instanceSpec: node,
    },
    summary: {
      peakRps,
      staticInstances,
      minElasticInstancesUsed: Math.min(...hourly.map((h) => h.elasticInstances)),
      maxElasticInstancesUsed: Math.max(...hourly.map((h) => h.elasticInstances)),
      dailyStaticCostUsd: round2(dailyStaticCostUsd),
      dailyElasticCostUsd: round2(dailyElasticCostUsd),
      monthlyStaticCostUsd,
      monthlyElasticCostUsd,
      savingsUsd,
      savingsPct,
      avgElasticCpuPct: round2(totalElasticCpu / 24),
      avgStaticCpuPct: round2(totalStaticCpu / 24),
      scaleEventsCount: events.length,
      slaBreachHours,
    },
    hourly,
    events,
  };
}
