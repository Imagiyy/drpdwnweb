// ==========================================================================
// Jinna MPCS Audit Para & Slip Explorer - 5-Step Cascading Controller
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {

  // Verify MPCS_DATA loaded
  if (typeof MPCS_DATA === 'undefined' || !Array.isArray(MPCS_DATA)) {
    console.error('MPCS_DATA is not defined or invalid.');
    return;
  }

  // DOM Elements
  const deptSelect = document.getElementById('dept-select');
  const headingEnSelect = document.getElementById('heading-en-select');
  const headingTaSelect = document.getElementById('heading-ta-select');
  const itemSelect = document.getElementById('item-select');

  const step1Card = document.getElementById('step-1-card');
  const step2Card = document.getElementById('step-2-card');
  const step3Card = document.getElementById('step-3-card');
  const step4Card = document.getElementById('step-4-card');
  const step5Card = document.getElementById('step-5-card');

  const deptBadge = document.getElementById('dept-badge');
  const headingEnBadge = document.getElementById('heading-en-badge');
  const headingTaBadge = document.getElementById('heading-ta-badge');
  const itemBadge = document.getElementById('item-badge');

  const typeButtons = document.querySelectorAll('.type-btn');

  const resultCard = document.getElementById('result-card');
  const resSno = document.getElementById('res-sno');
  const resDept = document.getElementById('res-dept');
  const resHeadingEn = document.getElementById('res-heading-en');
  const resHeadingTa = document.getElementById('res-heading-ta');
  const resContent = document.getElementById('res-content');
  const tabPara = document.getElementById('tab-para');
  const tabSlip = document.getElementById('tab-slip');
  const copyBtn = document.getElementById('copy-btn');

  const resetBtn = document.getElementById('reset-btn');
  const globalSearch = document.getElementById('global-search');
  const searchResultsOverlay = document.getElementById('search-results-overlay');
  const searchResultsList = document.getElementById('search-results-list');
  const searchCount = document.getElementById('search-count');

  const statDepartments = document.getElementById('stat-departments');
  const statHeadings = document.getElementById('stat-headings');
  const statParas = document.getElementById('stat-paras');

  // Application State
  let activeContentType = 'para'; // 'para', 'slip', 'both'
  let currentActiveTab = 'para';  // 'para', 'slip'
  let activeSelectedItem = null;

  // Initialize Stats & Unique Departments
  const departments = [...new Set(MPCS_DATA.map(item => item.department))];

  statDepartments.textContent = departments.length;
  statHeadings.textContent = MPCS_DATA.length;
  statParas.textContent = MPCS_DATA.length;

  deptBadge.textContent = `${departments.length} Available`;

  // Populate Step 1: Departments
  departments.forEach(dept => {
    const count = MPCS_DATA.filter(item => item.department === dept).length;
    const option = document.createElement('option');
    option.value = dept;
    option.textContent = `${dept} (${count} Paras)`;
    deptSelect.appendChild(option);
  });

  // Step 1: Department Change Event
  deptSelect.addEventListener('change', (e) => {
    const selectedDept = e.target.value;

    resetStepsFrom(2);
    hideResultCard();

    if (!selectedDept) return;

    // Filter available items for selected Department
    const deptItems = MPCS_DATA.filter(item => item.department === selectedDept);

    // Populate Step 2 (Heading English)
    deptItems.forEach(item => {
      const option = document.createElement('option');
      option.value = item.sno;
      option.textContent = `[S.No ${item.sno}] ${item.heading_en}`;
      headingEnSelect.appendChild(option);
    });

    // Populate Step 3 (Heading Tamil)
    deptItems.forEach(item => {
      const option = document.createElement('option');
      option.value = item.sno;
      option.textContent = `[S.No ${item.sno}] ${item.heading_ta}`;
      headingTaSelect.appendChild(option);
    });

    // Enable Step 2 & Step 3
    headingEnSelect.disabled = false;
    headingTaSelect.disabled = false;
    step2Card.classList.remove('disabled');
    step2Card.classList.add('active-step');
    step3Card.classList.remove('disabled');

    headingEnBadge.textContent = `${deptItems.length} Headings Available`;
    headingTaBadge.textContent = `${deptItems.length} Headings Available`;
  });

  // Step 2: Heading in English Change Event
  headingEnSelect.addEventListener('change', (e) => {
    const snoVal = parseInt(e.target.value, 10);
    if (!snoVal) {
      resetStepsFrom(3);
      hideResultCard();
      return;
    }

    // Sync Step 3 (Heading Tamil)
    headingTaSelect.value = snoVal;

    // Enable Step 4 & Step 5
    enableStep4And5(snoVal);
  });

  // Step 3: Heading in Tamil Change Event
  headingTaSelect.addEventListener('change', (e) => {
    const snoVal = parseInt(e.target.value, 10);
    if (!snoVal) {
      resetStepsFrom(3);
      hideResultCard();
      return;
    }

    // Sync Step 2 (Heading English)
    headingEnSelect.value = snoVal;

    // Enable Step 4 & Step 5
    enableStep4And5(snoVal);
  });

  // Enable Step 4 & Step 5 with items
  function enableStep4And5(selectedSno) {
    const selectedDept = deptSelect.value;
    const deptItems = MPCS_DATA.filter(item => item.department === selectedDept);

    itemSelect.innerHTML = '<option value="">-- Choose Audit Item --</option>';
    deptItems.forEach(item => {
      const option = document.createElement('option');
      option.value = item.sno;
      option.textContent = `[S.No ${item.sno}] ${item.heading_en}`;
      if (item.sno === selectedSno) {
        option.selected = true;
      }
      itemSelect.appendChild(option);
    });

    itemSelect.disabled = false;

    step4Card.classList.remove('disabled');
    step4Card.classList.add('active-step');

    step5Card.classList.remove('disabled');
    step5Card.classList.add('active-step');

    itemBadge.textContent = `${deptItems.length} Items Available`;

    // Trigger Item Display
    const foundItem = MPCS_DATA.find(item => item.sno === selectedSno);
    if (foundItem) {
      activeSelectedItem = foundItem;
      displayResult(foundItem);
    }
  }

  // Step 4: Content Type Toggle Buttons
  typeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      typeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeContentType = btn.dataset.type;

      if (activeContentType === 'slip') {
        currentActiveTab = 'slip';
      } else if (activeContentType === 'para') {
        currentActiveTab = 'para';
      }

      if (activeSelectedItem) {
        displayResult(activeSelectedItem);
      }
    });
  });

  // Step 5: Item Select Change Event
  itemSelect.addEventListener('change', (e) => {
    const snoVal = parseInt(e.target.value, 10);
    if (!snoVal) {
      hideResultCard();
      return;
    }

    headingEnSelect.value = snoVal;
    headingTaSelect.value = snoVal;

    const foundItem = MPCS_DATA.find(item => item.sno === snoVal);
    if (foundItem) {
      activeSelectedItem = foundItem;
      displayResult(foundItem);
    }
  });

  // Tabs inside Result Card
  tabPara.addEventListener('click', () => {
    currentActiveTab = 'para';
    tabPara.classList.add('active');
    tabSlip.classList.remove('active');
    updateResultText();
  });

  tabSlip.addEventListener('click', () => {
    currentActiveTab = 'slip';
    tabSlip.classList.add('active');
    tabPara.classList.remove('active');
    updateResultText();
  });

  // Display Result Card
  function displayResult(item) {
    resSno.textContent = `S.No ${item.sno}`;
    resDept.textContent = item.department;
    resHeadingEn.textContent = item.heading_en;
    resHeadingTa.textContent = item.heading_ta;

    if (activeContentType === 'both') {
      tabPara.classList.remove('active');
      tabSlip.classList.remove('active');
      resContent.textContent = `=== 1. AUDIT PARA (தணிக்கைப் பத்தி) ===\n${item.para}\n\n=== 2. AUDIT SLIP (தணிக்கைக் குறிப்பு) ===\n${item.slip}`;
    } else {
      if (currentActiveTab === 'slip') {
        tabSlip.classList.add('active');
        tabPara.classList.remove('active');
      } else {
        tabPara.classList.add('active');
        tabSlip.classList.remove('active');
      }
      updateResultText();
    }

    resultCard.classList.add('active');
    resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function updateResultText() {
    if (!activeSelectedItem) return;
    if (currentActiveTab === 'slip') {
      resContent.textContent = activeSelectedItem.slip || 'No Slip description available.';
    } else {
      resContent.textContent = activeSelectedItem.para || 'No Para description available.';
    }
  }

  function hideResultCard() {
    resultCard.classList.remove('active');
    activeSelectedItem = null;
  }

  function resetStepsFrom(stepNum) {
    if (stepNum <= 2) {
      headingEnSelect.innerHTML = '<option value="">-- Choose English Heading --</option>';
      headingEnSelect.disabled = true;
      step2Card.classList.add('disabled');
      step2Card.classList.remove('active-step');
      headingEnBadge.textContent = 'Select Dept First';
    }
    if (stepNum <= 3) {
      headingTaSelect.innerHTML = '<option value="">-- Choose Tamil Heading --</option>';
      headingTaSelect.disabled = true;
      step3Card.classList.add('disabled');
      step3Card.classList.remove('active-step');
      headingTaBadge.textContent = 'Select Dept First';
    }
    if (stepNum <= 4) {
      step4Card.classList.add('disabled');
      step4Card.classList.remove('active-step');
    }
    if (stepNum <= 5) {
      itemSelect.innerHTML = '<option value="">-- Choose Audit Item --</option>';
      itemSelect.disabled = true;
      step5Card.classList.add('disabled');
      step5Card.classList.remove('active-step');
      itemBadge.textContent = 'Select Previous Steps First';
    }
  }

  // Copy to Clipboard
  copyBtn.addEventListener('click', () => {
    if (!activeSelectedItem) return;

    const formattedText = `S.No ${activeSelectedItem.sno} | Department: ${activeSelectedItem.department}\nEnglish Heading: ${activeSelectedItem.heading_en}\nTamil Heading: ${activeSelectedItem.heading_ta}\n\nCONTENT:\n${resContent.textContent}`;

    navigator.clipboard.writeText(formattedText).then(() => {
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
    resetStepsFrom(2);
    hideResultCard();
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
      const matchHeadingEn = item.heading_en.toLowerCase().includes(query);
      const matchHeadingTa = item.heading_ta.toLowerCase().includes(query);
      const matchSlip = item.slip.toLowerCase().includes(query);
      const matchPara = item.para.toLowerCase().includes(query);
      return matchSno || matchDept || matchHeadingEn || matchHeadingTa || matchSlip || matchPara;
    });

    searchCount.textContent = matches.length;
    searchResultsList.innerHTML = '';

    if (matches.length === 0) {
      searchResultsList.innerHTML = '<div style="padding: 1rem; color: #94a3b8; text-align: center;">No matching audit paras found.</div>';
    } else {
      matches.slice(0, 30).forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'search-result-item';
        itemEl.innerHTML = `
          <div class="item-meta">
            <span class="badge badge-sno">S.No ${item.sno}</span>
            <span class="badge badge-dept">${item.department}</span>
          </div>
          <div class="item-text">
            <strong>${item.heading_en}</strong><br>
            <span style="font-family: 'Mukta Malar', sans-serif; color: #cbd5e1;">${item.heading_ta}</span>
          </div>
        `;

        itemEl.addEventListener('click', () => {
          deptSelect.value = item.department;
          deptSelect.dispatchEvent(new Event('change'));

          headingEnSelect.value = item.sno;
          headingEnSelect.dispatchEvent(new Event('change'));

          searchResultsOverlay.classList.remove('active');
          globalSearch.value = '';
        });

        searchResultsList.appendChild(itemEl);
      });
    }

    searchResultsOverlay.classList.add('active');
  });

});
