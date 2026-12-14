/* ==========================================================================
   AGRO THAI FOODS — Career Opportunities & HRMS Portal Controller
   --------------------------------------------------------------------------
   HOW TO UPDATE:
   1. Update `HRMS_CONFIG.portalBaseUrl` if your HRMS recruitment URL changes.
   2. Add, edit, or reorder roles inside `CAREER_DEPARTMENTS` below.
   ========================================================================== */

export const HRMS_CONFIG = {
  portalBaseUrl: 'https://hr.agrothaifoods.com/careers',
};

export const CAREER_DEPARTMENTS = [
  {
    department: 'Sales & Distribution',
    roles: [
      'Regional Sales Manager',
      'Area Sales Manager',
      'Key Account Manager (MT Department)',
      'Export Manager',
      'Modern Trade Executive',
      'Sales Officer',
      'Sales Supervisor',
      'Sales Representative (SR)',
      'On-Trade Officer',
      'Merchandiser',
      'Market (Poster Staff)',
    ],
  },
  {
    department: 'Brand, Marketing & Events',
    roles: [
      'Brand Manager',
      'Brand Assistant',
      'Event Manager',
      'Event Assistant',
      'Social Media Manager',
      'Social Media Officer',
      'Influencer Marketing Officer',
      'Graphic Designer',
      'Assistant Content Writer',
      'Spokesperson',
    ],
  },
  {
    department: 'HR & Administration',
    roles: [
      'HR Head',
      'HR Assistant',
      'Office Assistant',
      'Receptionist',
    ],
  },
  {
    department: 'Finance, Accounts & Legal',
    roles: [
      'Finance Officer',
      'Account Assistant',
      'Legal Officer',
    ],
  },
  {
    department: 'IT & MIS',
    roles: [
      'IT Manager',
      'IT Officer',
      'MIS Officer',
    ],
  },
  {
    department: 'Operations & Supply Chain',
    roles: [
      'Operations Manager',
      'Tracking Manager',
    ],
  },
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderDepartmentCard({ department, roles }) {
  const roleLabel = roles.length === 1 ? '1 Role' : `${roles.length} Roles`;
  const chipsHtml = roles
    .map((role) => `<li class="cr-role-chip">${escapeHtml(role)}</li>`)
    .join('');

  return `
    <article class="cr-dept-card" aria-label="${escapeHtml(department)}">
      <header class="cr-dept-header">
        <h3 class="cr-dept-title">${escapeHtml(department)}</h3>
        <span class="cr-dept-count">${roleLabel}</span>
      </header>
      <ul class="cr-role-chips" aria-label="Roles in ${escapeHtml(department)}">
        ${chipsHtml}
      </ul>
    </article>
  `;
}

function initCareersPortal() {
  const headerEl = document.getElementById('careers-header');
  const filterBarEl = document.getElementById('dept-filter-bar');
  const listEl = document.getElementById('vacancy-list');
  const countTextEl = document.getElementById('vacancy-count-text');
  const heroCountEl = document.getElementById('hero-open-count');

  // Wire global HRMS portal links
  const hrmsLinkIds = [
    'header-hrms-btn',
    'hero-hrms-btn',
    'vacancies-hrms-btn',
    'general-hrms-btn',
    'footer-hrms-link',
  ];
  hrmsLinkIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.href = HRMS_CONFIG.portalBaseUrl;
  });

  const totalRoles = CAREER_DEPARTMENTS.reduce((sum, group) => sum + group.roles.length, 0);
  if (heroCountEl) heroCountEl.textContent = String(totalRoles);

  // Header scroll polarity
  const syncHeaderScroll = () => {
    if (!headerEl) return;
    headerEl.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  syncHeaderScroll();
  window.addEventListener('scroll', syncHeaderScroll, { passive: true });

  const departmentNames = CAREER_DEPARTMENTS.map((group) => group.department);
  const filterOptions = ['All', ...departmentNames];

  const initialDeptParam = new URLSearchParams(window.location.search).get('dept');
  let activeDept = filterOptions.includes(initialDeptParam) ? initialDeptParam : 'All';

  function renderFilters() {
    if (!filterBarEl) return;
    filterBarEl.innerHTML = filterOptions
      .map((dept) => {
        const isActive = dept === activeDept;
        const count =
          dept === 'All'
            ? totalRoles
            : CAREER_DEPARTMENTS.find((group) => group.department === dept)?.roles.length || 0;
        return `<button type="button" class="cr-filter-pill${isActive ? ' is-active' : ''}" data-dept="${escapeHtml(dept)}" aria-pressed="${isActive}">
          <span>${escapeHtml(dept)}</span>
          <span class="cr-filter-count">${count}</span>
        </button>`;
      })
      .join('');
  }

  function renderOpportunities() {
    if (!listEl) return;
    const visibleGroups =
      activeDept === 'All'
        ? CAREER_DEPARTMENTS
        : CAREER_DEPARTMENTS.filter((group) => group.department === activeDept);

    const visibleRoleCount = visibleGroups.reduce((sum, group) => sum + group.roles.length, 0);

    if (countTextEl) {
      if (activeDept === 'All') {
        countTextEl.textContent = `Showing all ${visibleRoleCount} career opportunities across ${CAREER_DEPARTMENTS.length} departments`;
      } else {
        const label = visibleRoleCount === 1 ? 'opportunity' : 'opportunities';
        countTextEl.textContent = `Showing ${visibleRoleCount} ${label} in ${activeDept}`;
      }
    }

    listEl.classList.toggle('is-single', visibleGroups.length === 1);
    listEl.innerHTML = visibleGroups.map(renderDepartmentCard).join('');
  }

  filterBarEl?.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-dept]');
    if (!btn) return;
    activeDept = btn.getAttribute('data-dept') || 'All';
    renderFilters();
    renderOpportunities();
  });

  renderFilters();
  renderOpportunities();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCareersPortal, { once: true });
  } else {
    initCareersPortal();
  }
}
