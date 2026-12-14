/* ==========================================================================
   AGRO THAI FOODS — Career Portal & HRMS Link Controller
   --------------------------------------------------------------------------
   HOW TO CONNECT YOUR LIVE HRMS:
   1. Replace `portalBaseUrl` with your HRMS recruitment/careers URL
      (e.g. 'https://hrms.agrothaifoods.com/careers').
   2. Optionally set a custom `hrmsUrl` on any individual vacancy below, OR
      let `buildApplyUrl(job)` append `?job=JOB_CODE` automatically.
   3. Add, edit, or remove roles in the `VACANCIES` array below.
   ========================================================================== */

export const HRMS_CONFIG = {
  // Live HRMS recruitment portal URL:
  portalBaseUrl: 'https://hr.agrothaifoods.com/careers',
  // General / open application URL on your HRMS:
  generalApplyUrl: 'https://hr.agrothaifoods.com/careers',
  // Optional: query parameter name your HRMS uses to pre-select a vacancy
  jobQueryParam: 'vacancy',
};

export const VACANCIES = [
  {
    id: 'area-sales-manager',
    jobCode: 'ATF-SLS-101',
    title: 'Area Sales Manager — FMCG Beverages',
    department: 'Sales & Distribution',
    location: 'Kathmandu / Regional Travel',
    type: 'Full-Time',
    experience: '4+ Years Experience',
    summary:
      'Lead distributor partnerships, cold-store placement, and territory revenue growth for Xtreme Energy Drink, Max Tiger, BAM BAM!, and Juice Jelly.',
    responsibilities: [
      'Manage regional distributors, wholesale accounts, and modern-trade retail execution.',
      'Drive monthly volume targets, chiller visibility, and new outlet expansion.',
      'Coach territory sales executives and report weekly market intelligence.',
    ],
    requirements: [
      'Bachelor’s degree in Business / Management (MBA preferred).',
      '4+ years in FMCG or beverage sales with proven distributor network management.',
      'Strong negotiation, forecasting, and field leadership skills.',
    ],
    // Optional per-role override: set a direct HRMS job URL if different from default
    hrmsUrl: '',
  },
  {
    id: 'production-qa-officer',
    jobCode: 'ATF-PRD-204',
    title: 'Production & Quality Assurance Officer',
    department: 'Production & QA',
    location: 'Factory / Plant Operations',
    type: 'Full-Time',
    experience: '2–5 Years Experience',
    summary:
      'Oversee beverage batch quality, hygiene standards, and high-speed canning/PET bottling compliance to ensure consistent flavor and safety.',
    responsibilities: [
      'Conduct in-process physicochemical and sensory checks across production shifts.',
      'Maintain GMP, HACCP, and food-safety documentation for every batch.',
      'Coordinate with bottling and maintenance teams to minimize line downtime.',
    ],
    requirements: [
      'B.Tech / B.Sc. in Food Technology, Microbiology, or Chemical Engineering.',
      '2+ years of QA/QC experience in beverage or food manufacturing.',
      'Familiarity with lab instrumentation, Brix/carbonation testing, and audit records.',
    ],
    hrmsUrl: '',
  },
  {
    id: 'brand-trade-marketing-exec',
    jobCode: 'ATF-MKT-302',
    title: 'Brand & Trade Marketing Executive',
    department: 'Marketing & Brand',
    location: 'Corporate Office',
    type: 'Full-Time',
    experience: '2+ Years Experience',
    summary:
      'Execute high-energy on-ground activations, music/sports sponsorships, POS branding, and digital campaigns across our flagship beverage lineup.',
    responsibilities: [
      'Plan and execute trade visibility, retail merchandising, and sampling activations.',
      'Collaborate with creators, event partners, and agencies on campaign launches.',
      'Track campaign ROI, social engagement, and retail sell-through lift.',
    ],
    requirements: [
      'Bachelor’s degree in Marketing, Communications, or related field.',
      '2+ years in FMCG brand activation, trade marketing, or agency account management.',
      'Strong visual taste, vendor coordination, and bilingual communication skills.',
    ],
    hrmsUrl: '',
  },
  {
    id: 'supply-chain-coordinator',
    jobCode: 'ATF-SCM-405',
    title: 'Supply Chain & Logistics Coordinator',
    department: 'Supply Chain & Logistics',
    location: 'Corporate Office / Dispatch Hub',
    type: 'Full-Time',
    experience: '2–4 Years Experience',
    summary:
      'Coordinate nationwide dispatch schedules, warehouse inventory accuracy, and fleet routing across our 77-district cold-store distribution network.',
    responsibilities: [
      'Schedule daily distributor dispatches and monitor on-time delivery KPIs.',
      'Reconcile finished-goods stock, raw material inflows, and FIFO rotation.',
      'Optimize transport partners and freight cost efficiency across routes.',
    ],
    requirements: [
      'Bachelor’s degree in Supply Chain, Operations, or Business Administration.',
      '2+ years in FMCG warehousing, dispatch planning, or logistics coordination.',
      'Proficiency with ERP/inventory systems and Excel reporting.',
    ],
    hrmsUrl: '',
  },
  {
    id: 'mechanical-maintenance-engineer',
    jobCode: 'ATF-ENG-508',
    title: 'Plant Mechanical & Utility Engineer',
    department: 'Production & QA',
    location: 'Factory / Plant Operations',
    type: 'Full-Time',
    experience: '3+ Years Experience',
    summary:
      'Lead preventive maintenance and reliability engineering for automated filling, labeling, chiller, and packaging machinery.',
    responsibilities: [
      'Execute preventive and predictive maintenance schedules for bottling lines.',
      'Troubleshoot pneumatic, hydraulic, and utility systems rapidly during runs.',
      'Manage critical spare-parts inventory and equipment safety standards.',
    ],
    requirements: [
      'Bachelor’s degree or Diploma in Mechanical / Industrial Engineering.',
      '3+ years maintaining high-speed FMCG bottling, canning, or packaging machinery.',
      'Hands-on diagnostic mindset and commitment to plant safety.',
    ],
    hrmsUrl: '',
  },
  {
    id: 'hr-talent-executive',
    jobCode: 'ATF-HR-601',
    title: 'HR & Talent Acquisition Executive',
    department: 'Finance & HR',
    location: 'Corporate Office',
    type: 'Full-Time',
    experience: '2+ Years Experience',
    summary:
      'Manage end-to-end recruitment via our HRMS, employee onboarding, attendance operations, and people engagement initiatives.',
    responsibilities: [
      'Manage job postings, candidate pipelines, and interview coordination in HRMS.',
      'Lead smooth onboarding, documentation, and induction for corporate and field hires.',
      'Support payroll inputs, statutory compliance, and employee engagement programs.',
    ],
    requirements: [
      'Bachelor’s or Master’s degree in HR Management or Business Administration.',
      '2+ years of HR operations and recruitment experience, ideally using an HRMS.',
      'High integrity, organized execution, and strong interpersonal skills.',
    ],
    hrmsUrl: '',
  },
];

function buildApplyUrl(job) {
  if (job?.hrmsUrl) return job.hrmsUrl;
  try {
    const url = new URL(HRMS_CONFIG.portalBaseUrl);
    if (job?.jobCode) {
      url.searchParams.set(HRMS_CONFIG.jobQueryParam, job.jobCode);
    }
    return url.toString();
  } catch {
    return HRMS_CONFIG.portalBaseUrl;
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function initCareersPortal() {
  const headerEl = document.getElementById('careers-header');
  const filterBarEl = document.getElementById('dept-filter-bar');
  const searchInputEl = document.getElementById('vacancy-search');
  const listEl = document.getElementById('vacancy-list');
  const emptyEl = document.getElementById('vacancy-empty');
  const countTextEl = document.getElementById('vacancy-count-text');
  const heroCountEl = document.getElementById('hero-open-count');
  const resetBtnEl = document.getElementById('reset-filters-btn');

  // Wire global HRMS portal buttons
  const headerHrmsBtn = document.getElementById('header-hrms-btn');
  const heroHrmsBtn = document.getElementById('hero-hrms-btn');
  const generalHrmsBtn = document.getElementById('general-hrms-btn');
  const footerHrmsLink = document.getElementById('footer-hrms-link');

  if (headerHrmsBtn) headerHrmsBtn.href = HRMS_CONFIG.portalBaseUrl;
  if (heroHrmsBtn) heroHrmsBtn.href = HRMS_CONFIG.portalBaseUrl;
  if (generalHrmsBtn) generalHrmsBtn.href = HRMS_CONFIG.generalApplyUrl;
  if (footerHrmsLink) footerHrmsLink.href = HRMS_CONFIG.portalBaseUrl;
  if (heroCountEl) heroCountEl.textContent = String(VACANCIES.length);

  // Header scroll polarity
  const syncHeaderScroll = () => {
    if (!headerEl) return;
    headerEl.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  syncHeaderScroll();
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });

  // Department filters
  const departments = ['All', ...Array.from(new Set(VACANCIES.map((j) => j.department)))];
  const initialDeptParam = new URLSearchParams(window.location.search).get('dept');
  let activeDept = departments.includes(initialDeptParam) ? initialDeptParam : 'All';
  let searchQuery = '';

  function renderFilters() {
    if (!filterBarEl) return;
    filterBarEl.innerHTML = departments
      .map((dept) => {
        const isActive = dept === activeDept;
        return `<button type="button" class="cr-filter-pill${isActive ? ' is-active' : ''}" data-dept="${escapeHtml(dept)}" aria-pressed="${isActive}">${escapeHtml(dept)}</button>`;
      })
      .join('');
  }

  function renderVacancies() {
    if (!listEl) return;
    const q = searchQuery.trim().toLowerCase();
    const filtered = VACANCIES.filter((job) => {
      const matchesDept = activeDept === 'All' || job.department === activeDept;
      if (!matchesDept) return false;
      if (!q) return true;
      const haystack = `${job.title} ${job.department} ${job.location} ${job.jobCode} ${job.summary}`.toLowerCase();
      return haystack.includes(q);
    });

    if (countTextEl) {
      const label = filtered.length === 1 ? 'vacancy' : 'vacancies';
      countTextEl.textContent =
        activeDept === 'All' && !q
          ? `Showing all ${filtered.length} open ${label}`
          : `Showing ${filtered.length} matching ${label}`;
    }

    if (filtered.length === 0) {
      listEl.innerHTML = '';
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;

    listEl.innerHTML = filtered
      .map((job, idx) => {
        const applyUrl = buildApplyUrl(job);
        const respHtml = job.responsibilities.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
        const reqHtml = job.requirements.map((item) => `<li>${escapeHtml(item)}</li>`).join('');

        return `
          <details class="cr-job-card"${idx === 0 ? ' open' : ''}>
            <summary class="cr-job-summary">
              <div class="cr-job-main">
                <div class="cr-job-badges">
                  <span class="cr-badge cr-badge--dept">${escapeHtml(job.department)}</span>
                  <span class="cr-badge cr-badge--type">${escapeHtml(job.type)}</span>
                  <span class="cr-badge cr-badge--code">${escapeHtml(job.jobCode)}</span>
                </div>
                <h3 class="cr-job-title">${escapeHtml(job.title)}</h3>
                <div class="cr-job-meta">
                  <span>${escapeHtml(job.location)}</span>
                  <span>·</span>
                  <span>${escapeHtml(job.experience)}</span>
                </div>
              </div>

              <div class="cr-job-summary-right">
                <span class="cr-job-toggle">
                  <span>Details</span>
                  <svg class="cr-job-chevron" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
              </div>
            </summary>

            <div class="cr-job-body">
              <p class="cr-job-overview">${escapeHtml(job.summary)}</p>

              <div class="cr-job-columns">
                <div class="cr-job-col">
                  <h4>Key Responsibilities</h4>
                  <ul>${respHtml}</ul>
                </div>
                <div class="cr-job-col">
                  <h4>Requirements</h4>
                  <ul>${reqHtml}</ul>
                </div>
              </div>

              <div class="cr-job-footer">
                <span class="cr-job-hrms-hint">Ref: <strong>${escapeHtml(job.jobCode)}</strong> · Redirects to Agro Thai Foods HRMS</span>
                <a href="${escapeHtml(applyUrl)}" class="cr-btn cr-btn--apply" target="_blank" rel="noopener noreferrer"
                  aria-label="Apply for ${escapeHtml(job.title)} on HRMS Portal">
                  <span>Apply for Vacancy</span>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M4.5 11.5L11.5 4.5M11.5 4.5H6M11.5 4.5V10" stroke="currentColor" stroke-width="1.8"
                      stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </a>
              </div>
            </div>
          </details>
        `;
      })
      .join('');
  }

  filterBarEl?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-dept]');
    if (!btn) return;
    activeDept = btn.getAttribute('data-dept') || 'All';
    renderFilters();
    renderVacancies();
  });

  searchInputEl?.addEventListener('input', (event) => {
    searchQuery = event.target.value || '';
    renderVacancies();
  });

  resetBtnEl?.addEventListener('click', () => {
    activeDept = 'All';
    searchQuery = '';
    if (searchInputEl) searchInputEl.value = '';
    renderFilters();
    renderVacancies();
  });

  renderFilters();
  renderVacancies();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCareersPortal, { once: true });
} else {
  initCareersPortal();
}
