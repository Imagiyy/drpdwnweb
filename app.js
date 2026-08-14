// ==========================================================================
// MPCS Categorization Explorer - Cascading Logic & Controller
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {

  // Verify MPCS_DATA loaded
  if (typeof MPCS_DATA === 'undefined' || !Array.isArray(MPCS_DATA)) {
    console.error('MPCS_DATA is not defined or invalid.');
    return;
  }

  // DOM Elements
  const deptSelect = document.getElementById('dept-select');
  const headingSelect = document.getElementById('heading-select');
  const paraSelect = document.getElementById('para-select');

  const step1Card = document.getElementById('step-1-card');
  const step2Card = document.getElementById('step-2-card');
  const step3Card = document.getElementById('step-3-card');

  const deptBadge = document.getElementById('dept-badge');
  const headingBadge = document.getElementById('heading-badge');
  const paraBadge = document.getElementById('para-badge');

  const resultCard = document.getElementById('result-card');
  const resSno = document.getElementById('res-sno');
  const resDept = document.getElementById('res-dept');
  const resHeading = document.getElementById('res-heading');
  const resEnglish = document.getElementById('res-english');
  const copyBtn = document.getElementById('copy-btn');

  const resetBtn = document.getElementById('reset-btn');
  const globalSearch = document.getElementById('global-search');
  const searchResultsOverlay = document.getElementById('search-results-overlay');
  const searchResultsList = document.getElementById('search-results-list');
  const searchCount = document.getElementById('search-count');

  // Stats Counters
  const statDepartments = document.getElementById('stat-departments');
  const statHeadings = document.getElementById('stat-headings');
  const statParas = document.getElementById('stat-paras');

  // Initialize Stats & Unique Lists
  const departments = [...new Set(MPCS_DATA.map(item => item.department))];
  const headingsAll = [...new Set(MPCS_DATA.map(item => item.heading))];

  statDepartments.textContent = departments.length;
  statHeadings.textContent = headingsAll.length;
  statParas.textContent = MPCS_DATA.length;

  deptBadge.textContent = `${departments.length} Available`;

  // Populate Level 1: Departments
  departments.forEach(dept => {
    const count = MPCS_DATA.filter(item => item.department === dept).length;
    const option = document.createElement('option');
    option.value = dept;
    option.textContent = `${dept} (${count} Paras)`;
    deptSelect.appendChild(option);
  });

  // Level 1 (Department) Change Event
  deptSelect.addEventListener('change', (e) => {
    const selectedDept = e.target.value;

    // Reset Level 2 & Level 3
    headingSelect.innerHTML = '<option value="">-- Choose Title / Heading --</option>';
    headingSelect.disabled = true;

    paraSelect.innerHTML = '<option value="">-- Choose Para Categorization --</option>';
    paraSelect.disabled = true;

    hideResultCard();

    if (!selectedDept) {
      step2Card.classList.add('disabled');
      step2Card.classList.remove('active-step');
      step3Card.classList.add('disabled');
      step3Card.classList.remove('active-step');
      headingBadge.textContent = 'Select Dept First';
      paraBadge.textContent = 'Select Heading First';
      return;
    }

    // Populate Level 2 (Headings for selected Department)
    const availableHeadings = [...new Set(
      MPCS_DATA
        .filter(item => item.department === selectedDept)
        .map(item => item.heading)
    )];

    availableHeadings.forEach(heading => {
      const hCount = MPCS_DATA.filter(item => item.department === selectedDept && item.heading === heading).length;
      const option = document.createElement('option');
      option.value = heading;
      option.textContent = `${heading} (${hCount} Paras)`;
      headingSelect.appendChild(option);
    });

    // Update UI step states
    headingSelect.disabled = false;
    step2Card.classList.remove('disabled');
    step2Card.classList.add('active-step');
    step3Card.classList.add('disabled');
    step3Card.classList.remove('active-step');

    headingBadge.textContent = `${availableHeadings.length} Headings Available`;
    paraBadge.textContent = 'Select Heading First';
  });

  // Level 2 (Title Heading) Change Event
  headingSelect.addEventListener('change', (e) => {
    const selectedDept = deptSelect.value;
    const selectedHeading = e.target.value;

    // Reset Level 3
    paraSelect.innerHTML = '<option value="">-- Choose Para Categorization --</option>';
    paraSelect.disabled = true;

    hideResultCard();

    if (!selectedHeading) {
      step3Card.classList.add('disabled');
      step3Card.classList.remove('active-step');
      paraBadge.textContent = 'Select Heading First';
      return;
    }

    // Populate Level 3 (Paras for selected Dept & Heading)
    const availableParas = MPCS_DATA.filter(
      item => item.department === selectedDept && item.heading === selectedHeading
    );

    availableParas.forEach(item => {
      const option = document.createElement('option');
      option.value = item.sno;
      option.textContent = `[S.No ${item.sno}] ${item.english}`;
      paraSelect.appendChild(option);
    });

    // Update UI step states
    paraSelect.disabled = false;
    step3Card.classList.remove('disabled');
    step3Card.classList.add('active-step');

    paraBadge.textContent = `${availableParas.length} Categorizations Available`;
  });

  // Level 3 (Para Categorization) Change Event
  paraSelect.addEventListener('change', (e) => {
    const selectedSno = parseInt(e.target.value, 10);
    if (!selectedSno) {
      hideResultCard();
      return;
    }

    const selectedItem = MPCS_DATA.find(item => item.sno === selectedSno);
    if (selectedItem) {
      displayResult(selectedItem);
    }
  });

  // Display Result Showcase Card
  function displayResult(item) {
    resSno.textContent = `S.No ${item.sno}`;
    resDept.textContent = item.department;
    resHeading.textContent = item.heading;
    resEnglish.textContent = item.english;

    resultCard.classList.add('active');
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function hideResultCard() {
    resultCard.classList.remove('active');
  }

  // Copy to Clipboard
  copyBtn.addEventListener('click', () => {
    const textToCopy = `S.No ${resSno.textContent.replace('S.No ', '')}\nDepartment: ${resDept.textContent}\nTitle Heading: ${resHeading.textContent}\nCategorization: ${resEnglish.textContent}`;
    
    navigator.clipboard.writeText(textToCopy).then(() => {
      copyBtn.classList.add('copied');
      copyBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        Copied!
      `;
      setTimeout(() => {
        copyBtn.classList.remove('copied');
        copyBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
          Copy Text
        `;
      }, 2000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  });

  // Reset Button
  resetBtn.addEventListener('click', () => {
    deptSelect.value = '';
    deptSelect.dispatchEvent(new Event('change'));
    globalSearch.value = '';
    searchResultsOverlay.classList.remove('active');
  });

  // Global Keyword Search Handler
  globalSearch.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    
    if (query.length < 2) {
      searchResultsOverlay.classList.remove('active');
      searchResultsList.innerHTML = '';
      return;
    }

    const matches = MPCS_DATA.filter(item => {
      const matchSno = `s.no ${item.sno}`.includes(query) || `${item.sno}` === query;
      const matchDept = item.department.toLowerCase().includes(query);
      const matchHeading = item.heading.toLowerCase().includes(query);
      const matchText = item.english.toLowerCase().includes(query);
      return matchSno || matchDept || matchHeading || matchText;
    });

    searchCount.textContent = matches.length;
    searchResultsList.innerHTML = '';

    if (matches.length === 0) {
      searchResultsList.innerHTML = '<div style="padding: 1rem; color: #94a3b8; text-align: center;">No matching categorizations found.</div>';
    } else {
      matches.slice(0, 30).forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'search-result-item';
        itemEl.innerHTML = `
          <div class="item-meta">
            <span class="badge badge-sno">S.No ${item.sno}</span>
            <span class="badge badge-dept">${item.department}</span>
          </div>
          <div class="item-text"><strong>${item.heading}</strong>: ${item.english}</div>
        `;

        itemEl.addEventListener('click', () => {
          // Auto-select in cascading dropdowns
          deptSelect.value = item.department;
          deptSelect.dispatchEvent(new Event('change'));

          headingSelect.value = item.heading;
          headingSelect.dispatchEvent(new Event('change'));

          paraSelect.value = item.sno;
          paraSelect.dispatchEvent(new Event('change'));

          // Hide search overlay
          searchResultsOverlay.classList.remove('active');
          globalSearch.value = '';
        });

        searchResultsList.appendChild(itemEl);
      });
    }

    searchResultsOverlay.classList.add('active');
  });

});
