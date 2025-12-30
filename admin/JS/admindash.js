document.addEventListener("DOMContentLoaded", () => {
    /* ================== COLLAPSIBLE MENU ================== */
    function setupCollapsibleMenu(menuItem) {
        const title = menuItem.querySelector(".menu-title");
        const arrow = title ? title.querySelector(".arrow-icon") : null;
        if (title && arrow) {
            if (menuItem.classList.contains("open")) {
                arrow.style.transform = "rotate(180deg)";
            }
            title.addEventListener("click", (event) => {
                event.preventDefault();
                const isOpen = menuItem.classList.toggle("open");
                arrow.style.transform = isOpen ? "rotate(180deg)" : "rotate(0deg)";
            });
        }
    }
    document.querySelectorAll(".has-submenu").forEach(setupCollapsibleMenu);

    /* ================== DASHBOARD LOGO CLICK ================== */
    const sidebarLogo = document.getElementById("sidebar-logo");
    const dashboardHeader = document.getElementById("dashboard-header"); 
    const dashboardContent = document.getElementById("dashboard-content"); 

    if (sidebarLogo) {
        sidebarLogo.addEventListener("click", (e) => {
            e.preventDefault();
            hideAllCharts(); // itago lahat ng ibang charts/forms
            if (dashboardHeader) {
                dashboardHeader.classList.remove("hidden");
                const titleEl = dashboardHeader.querySelector(".dashboard-title");
                if (titleEl) titleEl.textContent = "Dashboard";
            }
            if (dashboardContent) {
                dashboardContent.classList.remove("hidden");
            }
        });
    }

    /* ================== SIDEBAR TOGGLE (3 LINES) ================== */
    const menuIcon = document.querySelector(".menu-icon");
    const container = document.querySelector(".container");
    const sidebar = document.querySelector(".sidebar");

    if (menuIcon) {
        menuIcon.addEventListener("click", () => {
            container.classList.toggle("sidebar-closed");
            sidebar.classList.toggle("collapsed");
        });
    }

    /* ================== ANNOUNCEMENT FORM (PLUS ICON) ================== */
    const plusIcon = document.getElementById("plus-icon");
    const announcementFormContainer = document.createElement("div");
    document.body.appendChild(announcementFormContainer);

    announcementFormContainer.style.position = "fixed";
    announcementFormContainer.style.top = "50%";
    announcementFormContainer.style.left = "50%";
    announcementFormContainer.style.transform = "translate(-50%, -50%)";
    announcementFormContainer.style.backgroundColor = "#f9fafb";
    announcementFormContainer.style.border = "2px solid #4CAF50";
    announcementFormContainer.style.borderRadius = "12px";
    announcementFormContainer.style.boxShadow = "0 8px 20px rgba(0,0,0,0.3)";
    announcementFormContainer.style.padding = "25px";
    announcementFormContainer.style.width = "400px";
    announcementFormContainer.style.maxWidth = "90%";
    announcementFormContainer.style.maxHeight = "80vh";
    announcementFormContainer.style.overflowY = "auto";
    announcementFormContainer.style.zIndex = "1000";
    announcementFormContainer.style.fontFamily = "Arial, sans-serif";
    announcementFormContainer.style.color = "#333";
    announcementFormContainer.classList.add("hidden");

    announcementFormContainer.innerHTML = `
        <h3 style="text-align:center; color:#4CAF50; margin-bottom:15px;">Post Announcement / Update</h3>
        <input type="text" id="announcement-title" placeholder="Title" style="width:100%; margin-bottom:10px; padding:8px; border:1px solid #ccc; border-radius:6px;">
        <textarea id="announcement-content" placeholder="Content / Message" style="width:100%; height:100px; margin-bottom:10px; padding:8px; border:1px solid #ccc; border-radius:6px;"></textarea>
        <select id="announcement-category" style="width:100%; margin-bottom:10px; padding:8px; border:1px solid #ccc; border-radius:6px;">
            <option value="announcement">Announcement</option>
            <option value="policy">Policy Update</option>
        </select>
        <div style="text-align:right; margin-top:10px;">
            <button id="cancel-announcement" style="margin-right:5px; padding:8px 16px; background-color:#f44336; color:white; border:none; border-radius:6px; cursor:pointer;">Cancel</button>
            <button id="post-announcement" style="padding:8px 16px; background-color:#4CAF50; color:white; border:none; border-radius:6px; cursor:pointer;">Post</button>
        </div>
    `;

    const postBtn = announcementFormContainer.querySelector("#post-announcement");
    const cancelBtn = announcementFormContainer.querySelector("#cancel-announcement");

    postBtn.addEventListener("click", () => {
    const title = document.getElementById("announcement-title").value.trim();
    const content = document.getElementById("announcement-content").value.trim();
    const category = document.getElementById("announcement-category").value;

    if(!title || !content){
        alert("Please fill out both title and content.");
        return;
    }

    fetch('../PHP/post_announcement.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `title=${encodeURIComponent(title)}&content=${encodeURIComponent(content)}&category=${encodeURIComponent(category)}`
    })
    .then(res => res.json())
    .then(data => {
        alert(data.message);
        if(data.status === 'success'){
             // send notifications to users
        fetch('send_notification.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: `title=${encodeURIComponent(title)}&content=${encodeURIComponent(content)}`
        })
        .then(res2 => res2.json())
        .then(data2 => {
            alert(data2.message);
        });

            document.getElementById("announcement-title").value = "";
            document.getElementById("announcement-content").value = "";
            announcementFormContainer.classList.add("hidden");
        }else {
        alert(data.message);
    }
    })
    .catch(err => alert('Error posting announcement.'));
});

    cancelBtn.addEventListener("click", () => {
        announcementFormContainer.classList.add("hidden");
    });

    if (plusIcon) {
        plusIcon.addEventListener("click", () => {
            hideAllCharts();
            announcementFormContainer.classList.remove("hidden");
        });
    }

    /* ================== MENU CLICK HANDLERS ================== */
    const links = {
        "registration-link": "registration-chart-container",
        "conversion-metrics-link": "conversion-metrics-chart-container",
        "total-transaction-link": "total-transaction-chart-container",
        "performing-location-link": "performing-location-chart-container",
        "exchange-skills-link": "exchange-skills-chart-container",
        "review-user-link": "review-user-container",
        "system-ratings-link": "system-ratings-container",
        "report-monitoring-link": "report-monitoring-container",
         "reported-history-link": "reported-history-container",
         "archived-reports-link": "archived-reports-container",
         "manage-users-link": "manage-user-container",

    };

    Object.keys(links).forEach(linkId => {
        const link = document.getElementById(linkId);
        if (link) {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                showContent(links[linkId]);

                switch (linkId) {
                    case "registration-link": fetchRegistrationData(); break;
                    case "conversion-metrics-link": fetchConversionMetricsData(); break;
                    case "total-transaction-link": fetchTransactionData(); break;
                    case "performing-location-link": fetchLocationData(); break;
                    case "exchange-skills-link": fetchSkillsData(); break;
                    case "system-ratings-link": fetchRatingsData(); break;
                    case "report-monitoring-link": fetchReportsData(); break;
                    case "review-user-link": fetchReviewUserData(""); break;
                    case "reported-history-link": fetchReportedHistory(); break;
                    case "archived-reports-link": fetchArchivedReports(); break;
                    case "manage-users-link": fetchManageUsers(); break;

                    
                }
            });
        }
    });

    // Review User Search Input
// Review User Search Input
const searchInput = document.getElementById("user-search-input");
if (searchInput) {
    searchInput.addEventListener("keyup", function () {
        fetchReviewUserData(this.value);
    });
}



    /* ================== UTILITY ================== */
    function hideAllCharts() {
        document.querySelectorAll(".chart-content, .center-content").forEach(el => {
            el.classList.add("hidden");
        });
        announcementFormContainer.classList.add("hidden");

        // 🔹 Itago din dashboard
        if (dashboardHeader) dashboardHeader.classList.add("hidden");
        if (dashboardContent) dashboardContent.classList.add("hidden");
    }

    function showContent(contentId) {
        document.querySelectorAll(".chart-content, .center-content").forEach(section => {
            section.classList.add("hidden");
        });

        // 🔹 Itago dashboard kapag nag-open ng ibang chart
        if (dashboardHeader) dashboardHeader.classList.add("hidden");
        if (dashboardContent) dashboardContent.classList.add("hidden");

        const activeSection = document.getElementById(contentId);
        if (activeSection) activeSection.classList.remove("hidden");
    }
});

/* ================== CHART FETCH FUNCTIONS ================== */

// 1. Registration
function fetchRegistrationData() {
    fetch("../PHP/get_registration_data.php")
        .then(res => res.json())
        .then(data => {
            renderRegistrationChart(data);
        })
        .catch(() => {
            // fallback kahit may error
            renderRegistrationChart([]);
        });
}

function renderRegistrationChart(registrationData) {
    const allMonths = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const dataSource = (registrationData && registrationData.length > 0)
        ? registrationData
        : allMonths.map(month => ({ month: month, count: 0 }));

    const labels = dataSource.map(item => item.month);
    const monthlyCounts = dataSource.map(item => item.count);

    // Calculate cumulative growth
    let cumulative = 0;
    const cumulativeGrowth = monthlyCounts.map(count => cumulative += count);

    const totalUsers = monthlyCounts.reduce((sum, val) => sum + val, 0);
    const totalContainer = document.getElementById('registration-total');
    if (totalContainer) totalContainer.textContent = `Total Users: ${totalUsers}`;

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'Cumulative Growth',
                data: cumulativeGrowth,
                borderColor: '#38b449',
                backgroundColor: 'rgba(56, 180, 73, 0.2)',
                fill: false,
                tension: 0.3,
                pointBackgroundColor: '#38b449',
                pointRadius: 6,
                pointHoverRadius: 8
            }
        ]
    };

    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            const monthUsers = monthlyCounts[context.dataIndex];
                            return `Cumulative: ${context.formattedValue}, Monthly: ${monthUsers}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Number of Users' }
                },
                x: {
                    title: { display: true, text: 'Month' }
                }
            },
            animation: { duration: 1200, easing: 'easeOutQuart' }
        }
    };

    const ctx = document.getElementById('registration-chart');
    const existingChart = Chart.getChart(ctx);
    if (existingChart) existingChart.destroy();

    new Chart(ctx, config);
}
// === Inject Registered Users Modal with Filters + Downloads ===
// === Inject Registered Users Modal with Filters + Downloads ===
const modalWrapper = document.createElement('div');
modalWrapper.innerHTML = `
  <div id="usersModalOverlay" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; 
      background:rgba(0,0,0,0.5); z-index:9998;"></div>

  <div id="usersModal" style="display:none; position:fixed; top:50%; left:50%; transform:translate(-50%,-50%);
      width:85%; max-width:800px; max-height:80%; overflow:auto;
      background:#fff; border-radius:12px; box-shadow:0 10px 30px rgba(0,0,0,0.3); 
      padding:20px; z-index:9999;">
      
    <button id="closeUsersModal" style="float:right; background:transparent; border:none; font-size:20px; cursor:pointer;">×</button>
    <h3 style="margin-bottom:10px;">Registered Users</h3>

    <!-- Filter Row -->
    <div style="margin-bottom:12px; display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
      <label>Month:
        <select id="filterMonth">
          <option value="all">All</option>
          <option>January</option><option>February</option><option>March</option>
          <option>April</option><option>May</option><option>June</option>
          <option>July</option><option>August</option><option>September</option>
          <option>October</option><option>November</option><option>December</option>
        </select>
      </label>
      <label>Year:
        <input type="number" id="filterYear" min="2000" max="2100" style="width:90px;">
      </label>
      <button id="applyFilter" style="padding:6px 10px; cursor:pointer;">Apply</button>

      <!-- Show entries dropdown -->
      <div style="margin-left:auto; display:flex; gap:6px; align-items:center;">
        <label>Show
          <select id="userEntriesPerPage">
            <option value="5">5</option>
            <option value="10" selected>10</option>
            <option value="25">25</option>
            <option value="50">50</option>
          </select>
        entries</label>
      </div>
    </div>

    <!-- Downloads row -->
    <div style="margin-bottom:12px; display:flex; justify-content:flex-end; gap:6px;">
      <button id="downloadCSV" style="padding:6px 10px; cursor:pointer;">CSV</button>
      <button id="downloadExcel" style="padding:6px 10px; cursor:pointer;">Excel</button>
    </div>

    <!-- Table -->
    <table border="1" width="100%" style="border-collapse:collapse;" id="usersTable">
      <thead style="background:#f1f5f9;">
        <tr>
          <th style="padding:8px;">First Name</th>
          <th style="padding:8px;">Last Name</th>
          <th style="padding:8px;">Date Joined</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>

    <!-- Pagination controls -->
    <div id="usersPagination" style="margin-top:10px; display:flex; justify-content:center; gap:5px;"></div>
  </div>
`;

document.body.appendChild(modalWrapper);

let usersData = [];
let userCurrentPage = 1;

const viewBtn = document.getElementById('viewUsersBtn');
const modal = document.getElementById('usersModal');
const overlay = document.getElementById('usersModalOverlay');
const closeModal = document.getElementById('closeUsersModal');
const usersTableBody = document.querySelector('#usersTable tbody');

const monthSel = document.getElementById('filterMonth');
const yearInp = document.getElementById('filterYear');
const applyBtn = document.getElementById('applyFilter');

const dlCSV = document.getElementById('downloadCSV');
const dlExcel = document.getElementById('downloadExcel');
const entriesSel = document.getElementById('userEntriesPerPage');

// === Render table with pagination ===
function renderUsersTable() {
    const entries = parseInt(entriesSel.value);
    const start = (userCurrentPage - 1) * entries;
    const end = start + entries;
    const pageData = usersData.slice(start, end);

    usersTableBody.innerHTML = "";
    if (!pageData.length) {
        usersTableBody.innerHTML = `<tr><td colspan="3" style="padding:10px;">No users found</td></tr>`;
        return;
    }

    pageData.forEach(u => {
        usersTableBody.innerHTML += `
            <tr>
              <td style="padding:6px;">${u.first_name}</td>
              <td style="padding:6px;">${u.last_name}</td>
              <td style="padding:6px;">${u.date_joined}</td>
            </tr>`;
    });

    renderUsersPagination();
}

function renderUsersPagination() {
    const entries = parseInt(entriesSel.value);
    const totalPages = Math.ceil(usersData.length / entries);
    const paginationDiv = document.getElementById("usersPagination");
    paginationDiv.innerHTML = "";

    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");
        btn.textContent = i;
        btn.style.cssText = `
            padding:4px 8px;
            border:1px solid #ccc;
            background:${i === userCurrentPage ? "#38b449" : "#fff"};
            color:${i === userCurrentPage ? "#fff" : "#000"};
            border-radius:4px;
            cursor:pointer;`;
        btn.addEventListener("click", () => {
            userCurrentPage = i;
            renderUsersTable();
        });
        paginationDiv.appendChild(btn);
    }
}

// === Fetch and render users ===
function loadUsers() {
    const m = monthSel.value || 'all';
    const y = yearInp.value || '';
    fetch(`../PHP/get_registered_users.php?month=${encodeURIComponent(m)}&year=${encodeURIComponent(y)}`)
        .then(res => res.json())
        .then(json => {
            if (!json.success || !json.data.length) {
                usersTableBody.innerHTML = `<tr><td colspan="3" style="padding:10px;">No users found</td></tr>`;
                document.getElementById("usersPagination").innerHTML = "";
                return;
            }
            usersData = json.data;
            userCurrentPage = 1;
            renderUsersTable();
        })
        .catch(() => {
            usersTableBody.innerHTML = `<tr><td colspan="3" style="padding:10px; color:red;">Error loading data</td></tr>`;
            document.getElementById("usersPagination").innerHTML = "";
        });
}

// === Open modal ===
viewBtn.addEventListener('click', () => {
    if (!yearInp.value) yearInp.value = new Date().getFullYear();
    loadUsers();
    modal.style.display = "block";
    overlay.style.display = "block";
});

// === Close modal ===
function closeUsersModal() {
    modal.style.display = "none";
    overlay.style.display = "none";
}
closeModal.addEventListener('click', closeUsersModal);
overlay.addEventListener('click', closeUsersModal);

// === Apply Filter ===
applyBtn.addEventListener('click', loadUsers);

// === Entries change ===
entriesSel.addEventListener("change", () => {
    userCurrentPage = 1;
    renderUsersTable();
});

// === Downloads ===
function downloadFile(format) {
    const m = monthSel.value || 'all';
    const y = yearInp.value || '';
    window.location.href = `../PHP/download_registered_users.php?month=${m}&year=${y}&format=${format}`;
}
dlCSV.addEventListener('click', () => downloadFile('csv'));
dlExcel.addEventListener('click', () => downloadFile('excel'));


// --- AUTO-REFRESH CODE ---
// Tawagin agad sa page load
fetchRegistrationData();
// Mag-auto refresh every 5 seconds
setInterval(fetchRegistrationData, 5000);

// 2. Conversion Metrics
let totalTransactionData = [];
let conversionMetricsChartInstance = null;

function fetchConversionMetricsData() {
    fetch("../PHP/get_conversion_metrics.php")
        .then(res => res.json())
        .then(data => {
            totalTransactionData = data;
            renderConversionMetricsChart();
        })
        .catch(() => {
            totalTransactionData = [];
            renderConversionMetricsChart();
        });
}

function renderConversionMetricsChart() {
    const ctx = document.getElementById('conversion-metrics-chart').getContext('2d');

    // Compute completion rate from totalTransactionData
    const labels = totalTransactionData.map(item => item.month);
    const completionRates = totalTransactionData.map(item => {
        const total = item.pending + item.complete;
        return total > 0 ? Math.round((item.complete / total) * 100) : 0;
    });

    const data = {
        labels: labels,
        datasets: [{
            label: 'Completion Rate (%)',
            data: completionRates,
            borderColor: '#38b449', // green line
            backgroundColor: 'rgba(56, 180, 73, 0.2)', // semi-transparent fill
            borderWidth: 2,
            pointBackgroundColor: '#38b449',
            pointRadius: 5,
            pointHoverRadius: 7,
            tension: 0.2
        }]
    };

    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        boxWidth: 20
                    }
                },
                title: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        stepSize: 10,
                        callback: value => value + '%'
                    },
                    title: {
                        display: true,
                        text: 'Completion Rate (%)',
                        font: {
                            size: 14
                        }
                    },
                    grid: {
                        drawBorder: false,
                        color: 'rgba(0,0,0,0.1)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Month'
                    },
                    grid: {
                        drawBorder: false,
                        display: false
                    }
                }
            },
            // Animation for smooth effect
            animation: {
                easing: 'easeOutQuart',
                duration: 1200
            }
        }
    };

    // Destroy old chart if exists
    if (conversionMetricsChartInstance) conversionMetricsChartInstance.destroy();

    conversionMetricsChartInstance = new Chart(ctx, config);
}

// === Inject Completed Trades Modal ===
// === Inject Completed Trades Modal ===
const tradesModalWrapper = document.createElement('div');
tradesModalWrapper.innerHTML = `
  <div id="tradesModalOverlay" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:9998;"></div>

  <div id="tradesModal" style="display:none; position:fixed; top:50%; left:50%; transform:translate(-50%,-50%);
      width:90%; max-width:900px; max-height:80%; overflow:auto;
      background:#fff; border-radius:12px; box-shadow:0 10px 30px rgba(0,0,0,0.3); padding:20px; z-index:9999;">

    <button id="closeTradesModal" style="float:right; background:transparent; border:none; font-size:20px; cursor:pointer;">×</button>
    <h3 style="margin-bottom:10px;">Completed Trades</h3>

<div style="margin-bottom:12px; display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
  <label>Month:
    <select id="tradeFilterMonth">
      <option value="all">All</option>
      <option>January</option><option>February</option><option>March</option>
      <option>April</option><option>May</option><option>June</option>
      <option>July</option><option>August</option><option>September</option>
      <option>October</option><option>November</option><option>December</option>
    </select>
  </label>
  <label>Year:
    <input type="number" id="tradeFilterYear" min="2000" max="2100" style="width:90px;">
  </label>
  <button id="applyTradeFilter" style="padding:6px 10px; cursor:pointer;">Apply</button>

  <!-- Show entries dropdown -->
  <div style="margin-left:auto; display:flex; gap:6px; align-items:center;">
    <label>Show
      <select id="entriesPerPage">
        <option value="5">5</option>
        <option value="10" selected>10</option>
        <option value="25">25</option>
        <option value="50">50</option>
      </select>
    entries</label>
  </div>
</div>

<!-- Downloads row -->
<div style="margin-bottom:12px; display:flex; justify-content:flex-end; gap:6px;">
  <button id="downloadTradesCSV" style="padding:6px 10px; cursor:pointer;">CSV</button>
  <button id="downloadTradesExcel" style="padding:6px 10px; cursor:pointer;">Excel</button>
</div>


    <table border="1" width="100%" style="border-collapse:collapse;" id="tradesTable">
      <thead style="background:#f1f5f9;">
        <tr>
          <th style="padding:8px;">Sender</th>
          <th style="padding:8px;">Receiver</th>
          <th style="padding:8px;">Rating</th>
          <th style="padding:8px;">Date Completed</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>

    <!-- Pagination controls -->
    <div id="tradesPagination" style="margin-top:10px; display:flex; justify-content:center; gap:5px;"></div>
  </div>
`;

document.body.appendChild(tradesModalWrapper);

let tradesData = []; // store all fetched trades
let currentPage = 1;

const viewTradesBtn = document.getElementById('viewTradesBtn');
const tradesModal = document.getElementById('tradesModal');
const tradesOverlay = document.getElementById('tradesModalOverlay');
const closeTradesModal = document.getElementById('closeTradesModal');
const tradesTableBody = document.querySelector('#tradesTable tbody');

const tradeMonthSel = document.getElementById('tradeFilterMonth');
const tradeYearInp = document.getElementById('tradeFilterYear');
const applyTradeBtn = document.getElementById('applyTradeFilter');

const dlTradesCSV = document.getElementById('downloadTradesCSV');
const dlTradesExcel = document.getElementById('downloadTradesExcel');
const dlTradesPDF = document.getElementById('downloadTradesPDF');
function renderTradesTable() {
    const entries = parseInt(document.getElementById("entriesPerPage").value);
    const start = (currentPage - 1) * entries;
    const end = start + entries;
    const pageData = tradesData.slice(start, end);

    tradesTableBody.innerHTML = "";
    if (!pageData.length) {
        tradesTableBody.innerHTML = `<tr><td colspan="4" style="padding:10px;">No completed trades</td></tr>`;
        return;
    }

    pageData.forEach(t => {
        tradesTableBody.innerHTML += `
            <tr>
                <td style="padding:6px;">${t.sender}</td>
                <td style="padding:6px;">${t.receiver}</td>
                <td style="padding:6px;">${t.receiver_rating}</td>
                <td style="padding:6px;">${t.date_completed}</td>
            </tr>`;
    });

    renderPagination();
}

function renderPagination() {
    const entries = parseInt(document.getElementById("entriesPerPage").value);
    const totalPages = Math.ceil(tradesData.length / entries);
    const paginationDiv = document.getElementById("tradesPagination");
    paginationDiv.innerHTML = "";

    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");
        btn.textContent = i;
        btn.style.cssText = `
            padding:4px 8px; 
            border:1px solid #ccc; 
            background:${i === currentPage ? "#38b449" : "#fff"}; 
            color:${i === currentPage ? "#fff" : "#000"}; 
            border-radius:4px;
            cursor:pointer;`;
        btn.addEventListener("click", () => {
            currentPage = i;
            renderTradesTable();
        });
        paginationDiv.appendChild(btn);
    }
}

function loadTrades() {
    const m = tradeMonthSel.value || 'all';
    const y = tradeYearInp.value || '';
    fetch(`../PHP/get_completed_trades.php?month=${encodeURIComponent(m)}&year=${encodeURIComponent(y)}`)
        .then(res => res.json())
        .then(json => {
            if (!json.success || !json.data.length) {
                tradesTableBody.innerHTML = `<tr><td colspan="4" style="padding:10px;">No completed trades</td></tr>`;
                document.getElementById("tradesPagination").innerHTML = "";
                return;
            }
            tradesData = json.data; // store all
            currentPage = 1;        // reset page
            renderTradesTable();    // render first page
        })
        .catch(() => {
            tradesTableBody.innerHTML = `<tr><td colspan="4" style="padding:10px; color:red;">Error loading data</td></tr>`;
            document.getElementById("tradesPagination").innerHTML = "";
        });
}


viewTradesBtn.addEventListener('click', () => {
    if (!tradeYearInp.value) tradeYearInp.value = new Date().getFullYear();
    loadTrades();
    tradesModal.style.display = "block";
    tradesOverlay.style.display = "block";
});

function closeTrades() {
    tradesModal.style.display = "none";
    tradesOverlay.style.display = "none";
}
closeTradesModal.addEventListener('click', closeTrades);
tradesOverlay.addEventListener('click', closeTrades);

applyTradeBtn.addEventListener('click', loadTrades);

// Downloads
function downloadTrades(format) {
    const m = tradeMonthSel.value || 'all';
    const y = tradeYearInp.value || '';
    window.location.href = `../PHP/download_completed_trades.php?month=${m}&year=${y}&format=${format}`;
}
dlTradesCSV.addEventListener('click', () => downloadTrades('csv'));
dlTradesExcel.addEventListener('click', () => downloadTrades('excel'));


document.addEventListener("change", (e) => {
    if (e.target.id === "entriesPerPage") {
        currentPage = 1;
        renderTradesTable();
    }
});

// --- AUTO-REFRESH CODE ---
// Tawagin agad sa page load
fetchConversionMetricsData();
// Mag-auto refresh every 5 seconds
setInterval(fetchConversionMetricsData, 5000);

// 3. Total Transaction
function fetchTransactionData() {
    fetch("../PHP/get_transactions_data.php")
        .then(res => res.json())
        .then(data => {
            totalTransactionData = data;
            renderTotalTransactionChart();
        })
        .catch(() => {
            totalTransactionData = [];
            renderTotalTransactionChart();
        });
}

function renderTotalTransactionChart() {
    const labels = totalTransactionData.map(item => item.month);
    const pendingData = totalTransactionData.map(item => item.pending || 0);
    const completeData = totalTransactionData.map(item => item.complete || 0);

    const data = {
        labels: labels,
        datasets: [
            {
                label: 'Pending',
                data: pendingData,
                backgroundColor: '#f59e0b'
            },
            {
                label: 'Completed',
                data: completeData,
                backgroundColor: '#38b449'
            }
        ]
    };

    const config = {
        type: 'bar', // vertical bar chart
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' }
            },
            scales: {
                x: {
                    stacked: false, // <-- tanggalin stacking
                    title: { display: true, text: 'Month' }
                },
                y: {
                    beginAtZero: true,
                    stacked: false, // <-- tanggalin stacking
                    title: { display: true, text: 'Number of Transactions' }
                }
            },
            animation: {
                easing: 'easeOutQuart',
                duration: 1200
            }
        }
    };

    const ctx = document.getElementById('total-transaction-chart');
    const existingChart = Chart.getChart(ctx);
    if (existingChart) existingChart.destroy();

    new Chart(ctx, config);
}

// === Inject Total Transactions Modal ===
const transactionsModalWrapper = document.createElement('div');
transactionsModalWrapper.innerHTML = `
  <div id="transactionsModalOverlay" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%;
      background:rgba(0,0,0,0.5); z-index:9998;"></div>

  <div id="transactionsModal" style="display:none; position:fixed; top:50%; left:50%; transform:translate(-50%,-50%);
      width:90%; max-width:900px; max-height:80%; overflow:auto;
      background:#fff; border-radius:12px; box-shadow:0 10px 30px rgba(0,0,0,0.3); padding:20px; z-index:9999;">

    <button id="closeTransactionsModal" style="float:right; background:transparent; border:none; font-size:20px; cursor:pointer;">×</button>
    <h3 style="margin-bottom:10px;">Transactions</h3>

    <!-- Filters -->
    <div style="margin-bottom:12px; display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
      <label>Status:
        <select id="transactionStatus">
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
      </label>
      <label>Month:
        <select id="transactionMonth">
          <option value="all">All</option>
          <option>January</option><option>February</option><option>March</option>
          <option>April</option><option>May</option><option>June</option>
          <option>July</option><option>August</option><option>September</option>
          <option>October</option><option>November</option><option>December</option>
        </select>
      </label>
      <label>Year:
        <input type="number" id="transactionYear" min="2000" max="2100" style="width:90px;">
      </label>
      <button id="applyTransactionFilter" style="padding:6px 10px; cursor:pointer;">Apply</button>

      <!-- Show entries -->
      <div style="margin-left:auto; display:flex; gap:6px; align-items:center;">
        <label>Show
          <select id="transactionEntriesPerPage">
            <option value="5">5</option>
            <option value="10" selected>10</option>
            <option value="25">25</option>
            <option value="50">50</option>
          </select>
        entries</label>
      </div>
    </div>

    <!-- Downloads -->
    <div style="margin-bottom:12px; display:flex; justify-content:flex-end; gap:6px;">
      <button id="downloadTransactionsCSV" style="padding:6px 10px; cursor:pointer;">CSV</button>
      <button id="downloadTransactionsExcel" style="padding:6px 10px; cursor:pointer;">Excel</button>
    </div>

    <!-- Table -->
    <table border="1" width="100%" style="border-collapse:collapse;" id="transactionsTable">
      <thead style="background:#f1f5f9;">
        <tr>
          <th style="padding:8px;">Sender</th>
          <th style="padding:8px;">Receiver</th>
          <th style="padding:8px;">Status</th>
          <th style="padding:8px;">Date</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>

    <!-- Pagination -->
    <div id="transactionsPagination" style="margin-top:10px; display:flex; justify-content:center; gap:5px;"></div>
  </div>
`;
document.body.appendChild(transactionsModalWrapper);

// Variables
let transactionsData = [];
let transactionsPage = 1;

const viewTransactionsBtn = document.getElementById("viewTransactionsBtn");
const transactionsModal = document.getElementById("transactionsModal");
const transactionsOverlay = document.getElementById("transactionsModalOverlay");
const closeTransactionsModal = document.getElementById("closeTransactionsModal");
const transactionsTableBody = document.querySelector("#transactionsTable tbody");

const statusSel = document.getElementById("transactionStatus");
const monthSel2 = document.getElementById("transactionMonth");
const yearInp2 = document.getElementById("transactionYear");
const applyFilterBtn = document.getElementById("applyTransactionFilter");
const entriesSel2 = document.getElementById("transactionEntriesPerPage");

const dlTransCSV = document.getElementById("downloadTransactionsCSV");
const dlTransExcel = document.getElementById("downloadTransactionsExcel");

// Render table + pagination
function renderTransactionsTable() {
    const entries = parseInt(entriesSel2.value);
    const start = (transactionsPage - 1) * entries;
    const end = start + entries;
    const pageData = transactionsData.slice(start, end);

    transactionsTableBody.innerHTML = "";
    if (!pageData.length) {
        transactionsTableBody.innerHTML = `<tr><td colspan="4" style="padding:10px;">No transactions</td></tr>`;
        return;
    }

    pageData.forEach(t => {
        transactionsTableBody.innerHTML += `
            <tr>
              <td style="padding:6px;">${t.sender}</td>
              <td style="padding:6px;">${t.receiver}</td>
              <td style="padding:6px;">${t.status}</td>
              <td style="padding:6px;">${t.date}</td>
            </tr>`;
    });

    renderTransactionsPagination();
}

function renderTransactionsPagination() {
    const entries = parseInt(entriesSel2.value);
    const totalPages = Math.ceil(transactionsData.length / entries);
    const paginationDiv = document.getElementById("transactionsPagination");
    paginationDiv.innerHTML = "";
    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");
        btn.textContent = i;
        btn.style.cssText = `
          padding:4px 8px;
          border:1px solid #ccc;
          background:${i === transactionsPage ? "#38b449" : "#fff"};
          color:${i === transactionsPage ? "#fff" : "#000"};
          border-radius:4px;
          cursor:pointer;`;
        btn.addEventListener("click", () => {
            transactionsPage = i;
            renderTransactionsTable();
        });
        paginationDiv.appendChild(btn);
    }
}

// Fetch transactions
function loadTransactions() {
    const s = statusSel.value || "all";
    const m = monthSel2.value || "all";
    const y = yearInp2.value || "";
    fetch(`../PHP/get_all_transactions.php?status=${s}&month=${m}&year=${y}`)
        .then(res => res.json())
        .then(json => {
            if (!json.success || !json.data.length) {
                transactionsTableBody.innerHTML = `<tr><td colspan="4" style="padding:10px;">No transactions</td></tr>`;
                document.getElementById("transactionsPagination").innerHTML = "";
                return;
            }
            transactionsData = json.data;
            transactionsPage = 1;
            renderTransactionsTable();
        })
        .catch(() => {
            transactionsTableBody.innerHTML = `<tr><td colspan="4" style="padding:10px; color:red;">Error loading</td></tr>`;
            document.getElementById("transactionsPagination").innerHTML = "";
        });
}

// Modal events
viewTransactionsBtn.addEventListener("click", () => {
    if (!yearInp2.value) yearInp2.value = new Date().getFullYear();
    loadTransactions();
    transactionsModal.style.display = "block";
    transactionsOverlay.style.display = "block";
});
closeTransactionsModal.addEventListener("click", () => {
    transactionsModal.style.display = "none";
    transactionsOverlay.style.display = "none";
});
transactionsOverlay.addEventListener("click", () => {
    transactionsModal.style.display = "none";
    transactionsOverlay.style.display = "none";
});
applyFilterBtn.addEventListener("click", loadTransactions);
entriesSel2.addEventListener("change", () => {
    transactionsPage = 1;
    renderTransactionsTable();
});

// Downloads
function downloadTransactions(format) {
    const s = statusSel.value || "all";
    const m = monthSel2.value || "all";
    const y = yearInp2.value || "";
    window.location.href = `../PHP/download_transactions.php?status=${s}&month=${m}&year=${y}&format=${format}`;
}
dlTransCSV.addEventListener("click", () => downloadTransactions("csv"));
dlTransExcel.addEventListener("click", () => downloadTransactions("excel"));

// --- AUTO-REFRESH CODE ---
// Tawagin agad sa page load
fetchReviewUserData();
// Mag-auto refresh every 5 seconds
setInterval(fetchReviewUserData, 5000);

// 4. Exchange Skills
let exchangeSkillsData = [];
let exchangeSkillsLineChart = null; // line chart instance
let exchangeSkillsDonutChart = null; // donut chart instance

function fetchSkillsData() {
    const month = document.getElementById("skillsFilterMonth").value || "all";
    const year = document.getElementById("skillsFilterYear").value || new Date().getFullYear();
    const category = document.getElementById("skillsFilterCategory").value || "all"; // ✅ New line

    fetch(`../PHP/get_skills_data.php?month=${encodeURIComponent(month)}&year=${encodeURIComponent(year)}&category=${encodeURIComponent(category)}`)
        .then(res => res.json())
        .then(data => {
            exchangeSkillsData = data;
            renderExchangeSkillsCharts();
        })
        .catch(() => {
            exchangeSkillsData = [];
            renderExchangeSkillsCharts();
        });
}


function renderExchangeSkillsCharts() { 
    const ctxDonut = document.getElementById('exchange-skills-chart').getContext('2d');
    const ctxLine = document.getElementById('exchange-skills-linechart').getContext('2d');

    if (!Array.isArray(exchangeSkillsData) || exchangeSkillsData.length === 0) {
        // destroy old
        if (exchangeSkillsDonutChart) exchangeSkillsDonutChart.destroy();
        if (exchangeSkillsLineChart) exchangeSkillsLineChart.destroy();

        // donut placeholder
        exchangeSkillsDonutChart = new Chart(ctxDonut, {
            type: 'doughnut',
            data: { labels: ["No Data"], datasets: [{ data: [1], backgroundColor: ["#6f94ddff"] }] },
            options: { plugins: { legend: { display: false } } }
        });

        // line placeholder
        exchangeSkillsLineChart = new Chart(ctxLine, {
            type: 'line',
            data: { labels: [], datasets: [] },
            options: { plugins: { legend: { display: false } } }
        });

        document.getElementById("exchange-skills-total").textContent = "";
        return;
    }

    // ===== Donut chart =====
    const entries = parseInt(document.getElementById("skillsEntriesPerPage").value) || exchangeSkillsData.length;
    const limitedData = exchangeSkillsData.slice(0, entries);

    const labelsDonut = limitedData.map(item => item.skill);
    const countsDonut = limitedData.map(item => item.count);
    const colors = limitedData.map(item => item.color || "#f97316");

    if (exchangeSkillsDonutChart) exchangeSkillsDonutChart.destroy();
    exchangeSkillsDonutChart = new Chart(ctxDonut, {
        type: 'doughnut',
        data: { labels: labelsDonut, datasets: [{ data: countsDonut, backgroundColor: colors, hoverOffset: 4 }] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } }
        }
    });

   // ===== Line chart (growth per service) =====
const months = ["January","February","March","April","May","June",
                "July","August","September","October","November","December"];

const datasets = limitedData.map((item, idx) => ({
    label: item.skill,
    data: months.map(m => (item.monthlyCounts && item.monthlyCounts[m]) ? item.monthlyCounts[m] : 0),
    borderColor: item.color || colors[idx % colors.length],
    backgroundColor: (item.color || colors[idx % colors.length]) + "55",
    borderWidth: 2,
    tension: 0.2,
    fill: false
}));


    if (exchangeSkillsLineChart) exchangeSkillsLineChart.destroy();
    exchangeSkillsLineChart = new Chart(ctxLine, {
        type: 'line',
        data: { labels: months, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom' } },
            scales: {
                y: { beginAtZero: true, title: { display: true, text: "Trades" } },
                x: { title: { display: true, text: "Month" } }
            }
        }
    });
}

// --- Filters ---
document.getElementById("applySkillsFilter").addEventListener("click", fetchSkillsData);
document.getElementById("skillsEntriesPerPage").addEventListener("change", renderExchangeSkillsCharts);
document.getElementById("applySkillsFilter").addEventListener("click", fetchSkillsData);

// --- Downloads ---
function downloadSkills(format) {
    const month = document.getElementById("skillsFilterMonth").value || "all";
    const year = document.getElementById("skillsFilterYear").value || new Date().getFullYear();
    window.location.href = `../PHP/download_skills.php?month=${month}&year=${year}&format=${format}`;
}
document.getElementById("downloadSkillsCSV").addEventListener("click", () => downloadSkills("csv"));
document.getElementById("downloadSkillsExcel").addEventListener("click", () => downloadSkills("excel"));


//REVIEW USER
let reviewUsersData = [];
let originalUsersData = [];
function fetchReviewUserData() {
    const verified = document.getElementById("verifiedFilter")?.value || "all";
    const status   = document.getElementById("statusFilter")?.value || "all";
    const date     = document.getElementById("dateFilter")?.value || "all";
    const ratings  = document.getElementById("ratingsFilter")?.value || "default";
    const search   = document.getElementById("searchInput")?.value.trim().toLowerCase() || "";

    const params = new URLSearchParams({
        verified: verified,
        status: status,
        date: date,
        ratings: ratings,
        q: search
    });

    fetch(`../PHP/search_user.php?${params.toString()}`)
        .then(res => res.json())
        .then(data => {
            if (!data.success) {
                document.getElementById("review-user-list").innerHTML =
                    `<tr><td colspan="2" style="padding:10px;">${data.message}</td></tr>`;
                return;
            }
            reviewUsersData = data.data;
            originalUsersData = [...reviewUsersData]; 

            const sortVal = document.getElementById("nameSort").value;
            applySorting(sortVal);

            renderUserTable();
        })
        .catch(err => {
            console.error(err);
            document.getElementById("review-user-list").innerHTML =
                "<tr><td colspan='2' style='padding:10px; color:red;'>Error fetching data.</td></tr>";
        });
}

function applySorting(sortVal) {
    if (sortVal === "asc") {
        reviewUsersData.sort((a, b) => (a.first_name + " " + a.last_name).localeCompare(b.first_name + " " + b.last_name));
    } else if (sortVal === "desc") {
        reviewUsersData.sort((a, b) => (b.first_name + " " + b.last_name).localeCompare(a.first_name + " " + a.last_name));
    } else {
        reviewUsersData = [...originalUsersData];
    }
}

// --- Sorting function
document.getElementById("nameSort").addEventListener("change", function () {
    applySorting(this.value);
    renderUserTable();
});


function renderUserTable() {
    const reviewList = document.getElementById("review-user-list");
    reviewList.innerHTML = "";

    if (!reviewUsersData.length) {
        reviewList.innerHTML = "<tr><td colspan='2' style='padding:10px;'>No users found.</td></tr>";
        return;
    }

    reviewUsersData.forEach(user => {
        reviewList.innerHTML += `
            <tr>
                <td style="padding:6px;">${user.first_name} ${user.last_name}</td>
                <td style="padding:6px; text-align:center;">
                    <button class="view-details-btn" data-id="${user.id}"
                        style="padding:4px 8px; background:#2563eb; color:#fff; border:none; border-radius:4px; cursor:pointer;">
                        View Details
                    </button>
                </td>
            </tr>
        `;
    });
}

// --- Sorting
document.getElementById("nameSort").addEventListener("change", function () {
    const sortVal = this.value;

    if (sortVal === "asc") {
        reviewUsersData.sort((a, b) => (a.first_name + " " + a.last_name).localeCompare(b.first_name + " " + b.last_name));
    } else if (sortVal === "desc") {
        reviewUsersData.sort((a, b) => (b.first_name + " " + b.last_name).localeCompare(a.first_name + " " + a.last_name));
    } else {
        reviewUsersData = [...originalUsersData]; // balik sa default
    }
    renderUserTable();
});

function closeUserDetails() {
    document.getElementById("userDetailsModal").style.display = "none";
}

// Close button click
document.getElementById("closeUserDetailsBtn").addEventListener("click", closeUserDetails);

// Optional: close modal kapag ESC pinindot
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        closeUserDetails();
    }
});

// Optional: close kapag nag-click sa labas ng modal
document.getElementById("userDetailsModal").addEventListener("click", function (e) {
    if (e.target.id === "userDetailsModal") {
        closeUserDetails();
    }
});

// --- Event delegation for View Details
document.addEventListener("click", function (e) {
    if (e.target.classList.contains("view-details-btn")) {
        const userId = e.target.getAttribute("data-id");
        viewUserDetails(userId);
    }
});

function formatAddress(user) {
    const parts = [user.province, user.city, user.barangay].filter(Boolean);
    return parts.length ? parts.join(", ") : "No address provided";
}


function viewUserDetails(userId) {
    const user = reviewUsersData.find(u => u.id == userId);
    if (!user) return;

    let reportsHTML = "No reports";
    if (user.reports && user.reports.length) {
        reportsHTML = `<ul>` + user.reports.map(r =>
            `<li>${r.reporter_name}: "${r.message}" (${r.created_at})</li>`
        ).join("") + `</ul>`;
    }

    let ratingsHTML = "No ratings";
    if (user.ratings && user.ratings.length) {
        ratingsHTML = `<ul>` + user.ratings.map(rt =>
            `<li>⭐ ${rt.rating} from ${rt.from} (${rt.created_at})</li>`
        ).join("") + `</ul>`;
    }

    let actionsHTML = "No admin actions";
    if (user.admin_actions && user.admin_actions.length) {
        actionsHTML = `<ul>` + user.admin_actions.map(a =>
            `<li>${a.action_taken.toUpperCase()} – ${a.reviewer_notes} (${a.created_at})</li>`
        ).join("") + `</ul>`;
    }

    document.querySelector("#userDetailsTable tbody").innerHTML = `
        <tr><td style="padding:6px;">First Name</td><td style="padding:6px;">${user.first_name}</td></tr>
        <tr><td style="padding:6px;">Last Name</td><td style="padding:6px;">${user.last_name}</td></tr>
       <tr><td style="padding:6px;">Address</td><td style="padding:6px;">${formatAddress(user)}</td></tr>
        <tr><td style="padding:6px;">Email</td><td style="padding:6px;">${user.email}</td></tr>
        <tr><td style="padding:6px;">Verified</td><td style="padding:6px;">${user.verified == 1 ? "Yes" : "No"}</td></tr>
        <tr><td style="padding:6px;">Account Status</td><td style="padding:6px;">${user.account_status}</td></tr>
        <tr><td style="padding:6px;">Trade Ratings</td><td style="padding:6px;">${ratingsHTML}</td></tr>
        <tr><td style="padding:6px;">Reports</td><td style="padding:6px;">${reportsHTML}</td></tr>
        <tr><td style="padding:6px;">Admin Actions</td><td style="padding:6px;">${actionsHTML}</td></tr>
    `;
    document.getElementById("userDetailsModal").style.display = "flex";
}

function closeUserDetails() {
    document.getElementById("userDetailsModal").style.display = "none";
}

// ✅ expose close function
window.closeUserDetails = closeUserDetails;

["verifiedFilter","statusFilter","dateFilter","ratingsFilter"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener("change", fetchReviewUserData);
    }
});

// Search (case-insensitive)
const searchInput = document.getElementById("searchInput");
if (searchInput) {
    searchInput.addEventListener("input", fetchReviewUserData);
}

// Download buttons
const downloadCSVBtn = document.getElementById("downloadCSV");
if (downloadCSVBtn) {
    downloadCSVBtn.addEventListener("click", () => {
        const params = buildParams();
        window.location.href = `../PHP/download_users.php?format=csv&${params}`;
    });
}

const downloadExcelBtn = document.getElementById("downloadExcel");
if (downloadExcelBtn) {
    downloadExcelBtn.addEventListener("click", () => {
        const params = buildParams();
        window.location.href = `../PHP/download_users.php?format=excel&${params}`;
    });
}

// Helper para buuin query string
function buildParams() {
    const verified = document.getElementById("verifiedFilter").value;
    const status = document.getElementById("statusFilter").value;
    const date = document.getElementById("dateFilter").value;
    const ratings = document.getElementById("ratingsFilter").value;
    const search = document.getElementById("searchInput").value.trim().toLowerCase();
    return `verified=${verified}&status=${status}&date=${date}&ratings=${ratings}&q=${encodeURIComponent(search)}`;
}


// 6. System Ratings
function fetchRatingsData() {
    console.log("Fetching ratings at " + new Date().toLocaleTimeString());
    fetch("../PHP/get_ratings_data.php")
        .then(res => res.json())
        .then(data => {
            // Expecting data gaya ng: { star1: 5, star2: 10, star3: 7, star4: 15, star5: 20 }
            const systemRatingsData = {
                labels: ["1 Star", "2 Stars", "3 Stars", "4 Stars", "5 Stars"],
                datasets: [{
                    label: "Number of Ratings",
                    data: [data.star1, data.star2, data.star3, data.star4, data.star5],
                    backgroundColor: ["#ef4444", "#f65774ff", "#f59e0b", "#38b449", "#3b82f6"]
                }]
            };

            renderSystemRatingsChart(systemRatingsData);
        })

        
        .catch(() => {
            // fallback kapag may error
            const systemRatingsData = {
                labels: ["1 Star", "2 Stars", "3 Stars", "4 Stars", "5 Stars"],
                datasets: [{
                    label: "Number of Ratings",
                    data: [0, 0, 0, 0, 0],
                    backgroundColor: ["#ef4444", "#f97316", "#f59e0b", "#38b449", "#3b82f6"]
                }]
            };
            renderSystemRatingsChart(systemRatingsData);
        });
        
}

function renderSystemRatingsChart(systemRatingsData) { 
    const ctx = document.getElementById('system-ratings-chart');

    // Destroy existing chart to prevent duplicates
    const existingChart = Chart.getChart(ctx);
    if (existingChart) existingChart.destroy();

    new Chart(ctx, {
        type: 'bar',
        data: systemRatingsData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                title: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Number of Ratings' }
                },
                x: {
                    title: { display: true, text: 'Rating (Stars)' }
                }
            },
            animation: {
                easing: 'easeOutQuart', // smooth lift
                duration: 1200
            }
        }
    });
}

/* ===== System Ratings – Modal + Filters + Table + CSV/Excel ===== */

// Inject modal HTML (similar style to your other modals)
// ------------------------------
// SYSTEM RATINGS MODAL + TABLE
// ------------------------------

const sysRateModalWrapper = document.createElement('div');
sysRateModalWrapper.innerHTML = `
  <div id="sysRateModalOverlay" style="display:none; position:fixed; inset:0; background:rgba(0,0,0,0.5); z-index:9998;"></div>

  <div id="sysRateModal" style="display:none; position:fixed; top:50%; left:50%; transform:translate(-50%,-50%);
       width:90%; max-width:1000px; max-height:82%; overflow:auto; background:#fff; border-radius:12px;
       box-shadow:0 10px 30px rgba(0,0,0,0.3); padding:20px; z-index:9999;">

    <button id="closeSysRateModal" style="float:right; background:transparent; border:none; font-size:20px; cursor:pointer;">×</button>
    <h3 style="margin-bottom:10px;">System Ratings</h3>

    <!-- Filters row -->
    <div style="margin-bottom:12px; display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
      <label>Month:
        <select id="srFilterMonth">
          <option value="all">All</option>
          <option>January</option><option>February</option><option>March</option>
          <option>April</option><option>May</option><option>June</option>
          <option>July</option><option>August</option><option>September</option>
          <option>October</option><option>November</option><option>December</option>
        </select>
      </label>

      <label>Year:
        <input type="number" id="srFilterYear" min="2000" max="2100" style="width:90px;">
      </label>

      <label>Rating:
        <select id="srFilterRating">
          <option value="all">All</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
      </label>

      <!-- downloads on the right -->
      <div style="margin-left:auto; display:flex; gap:6px;">
        <button id="downloadSysRateCSV" style="padding:6px 10px; cursor:pointer;">CSV</button>
        <button id="downloadSysRateExcel" style="padding:6px 10px; cursor:pointer;">Excel</button>
      </div>
    </div>

    <!-- Show entries -->
    <div style="margin:10px 0; display:flex; justify-content:flex-end; align-items:center; gap:6px;">
      <label>Show
        <select id="srEntriesPerPage">
          <option value="5">5</option>
          <option value="10" selected>10</option>
          <option value="25">25</option>
          <option value="50">50</option>
        </select>
      entries</label>
    </div>

    <!-- Table -->
    <table border="1" width="100%" style="border-collapse:collapse;" id="sysRatingsTable">
      <thead style="background:#f1f5f9;">
        <tr>
          <th style="padding:8px;">Name</th>
          <th style="padding:8px;">Email</th>
          <th style="padding:8px;">Rating</th>
          <th style="padding:8px;">Date</th>
        </tr>
      </thead>
      <tbody></tbody>
    </table>

    <!-- Pagination -->
    <div id="srPagination" style="margin-top:10px; display:flex; justify-content:center; gap:5px;"></div>
  </div>
`;
document.body.appendChild(sysRateModalWrapper);

// --- STATE ---
let sysRateData = [];
let sysRatePage = 1;

// --- ELEMENTS ---
const viewSystemRatingsBtn = document.getElementById("viewSystemRatingsBtn");
const sysRateModal = document.getElementById("sysRateModal");
const sysRateOverlay = document.getElementById("sysRateModalOverlay");
const closeSysRateModal = document.getElementById("closeSysRateModal");
const srTbody = document.querySelector("#sysRatingsTable tbody");

const srMonthSel = document.getElementById("srFilterMonth");
const srYearInp  = document.getElementById("srFilterYear");
const srRatingSel = document.getElementById("srFilterRating");
const srEntriesSel = document.getElementById("srEntriesPerPage");

const dlSysRateCSV = document.getElementById("downloadSysRateCSV");
const dlSysRateExcel = document.getElementById("downloadSysRateExcel");

// --- FETCH ---
function loadSystemRatings() {
  const m = srMonthSel.value || 'all';
  const y = srYearInp.value || '';
  const r = srRatingSel.value || 'all';

  fetch(`../PHP/get_system_ratings_list.php?month=${encodeURIComponent(m)}&year=${encodeURIComponent(y)}&rating=${encodeURIComponent(r)}`)
    .then(res => res.json())
    .then(json => {
      if (!json.success) {
        srTbody.innerHTML = `<tr><td colspan="4" style="padding:10px;">${json.message || 'No data'}</td></tr>`;
        document.getElementById("srPagination").innerHTML = "";
        return;
      }
      sysRateData = json.data || [];
      sysRatePage = 1;
      renderSysRateTable();
    })
    .catch(() => {
      srTbody.innerHTML = `<tr><td colspan="4" style="padding:10px; color:red;">Error loading data</td></tr>`;
      document.getElementById("srPagination").innerHTML = "";
    });
}

// --- RENDER ---
function renderSysRateTable() {
  const entries = parseInt(srEntriesSel.value);
  const start = (sysRatePage - 1) * entries;
  const end = start + entries;
  const pageData = sysRateData.slice(start, end);

  srTbody.innerHTML = "";
  if (!pageData.length) {
    srTbody.innerHTML = `<tr><td colspan="4" style="padding:10px;">No ratings found</td></tr>`;
    document.getElementById("srPagination").innerHTML = "";
    return;
  }

  pageData.forEach(row => {
    srTbody.innerHTML += `
      <tr>
        <td style="padding:6px;">${row.name}</td>
        <td style="padding:6px;">${row.email}</td>
        <td style="padding:6px;">${'⭐'.repeat(row.rating)} (${row.rating})</td>
        <td style="padding:6px;">${row.date}</td>
      </tr>
    `;
  });

  renderSysRatePagination();
}

function renderSysRatePagination() {
  const entries = parseInt(srEntriesSel.value);
  const totalPages = Math.ceil(sysRateData.length / entries);
  const pag = document.getElementById("srPagination");
  pag.innerHTML = "";
  if (totalPages <= 1) return;

  for (let i=1;i<=totalPages;i++) {
    const b = document.createElement("button");
    b.textContent = i;
    b.style.cssText = `
      padding:4px 8px; border:1px solid #ccc;
      background:${i===sysRatePage ? "#38b449" : "#fff"};
      color:${i===sysRatePage ? "#fff" : "#000"};
      border-radius:4px; cursor:pointer;`;
    b.addEventListener("click", () => { sysRatePage = i; renderSysRateTable(); });
    pag.appendChild(b);
  }
}

// --- EVENTS ---
viewSystemRatingsBtn.addEventListener("click", () => {
  if (!srYearInp.value) srYearInp.value = new Date().getFullYear();
  loadSystemRatings();
  sysRateModal.style.display = "block";
  sysRateOverlay.style.display = "block";
});
closeSysRateModal.addEventListener("click", () => { sysRateModal.style.display = "none"; sysRateOverlay.style.display = "none"; });
sysRateOverlay.addEventListener("click", () => { sysRateModal.style.display = "none"; sysRateOverlay.style.display = "none"; });

srMonthSel.addEventListener("change", () => { loadSystemRatings(); });
srYearInp.addEventListener("change", () => { loadSystemRatings(); });
srRatingSel.addEventListener("change", () => { loadSystemRatings(); });
srEntriesSel.addEventListener("change", () => { sysRatePage = 1; renderSysRateTable(); });

// --- DOWNLOAD ---
function downloadSysRatings(format) {
  const m = srMonthSel.value || 'all';
  const y = srYearInp.value || '';
  const r = srRatingSel.value || 'all';
  window.location.href = `../PHP/download_system_ratings.php?format=${format}&month=${encodeURIComponent(m)}&year=${encodeURIComponent(y)}&rating=${encodeURIComponent(r)}`;
}
dlSysRateCSV.addEventListener("click", () => downloadSysRatings("csv"));
dlSysRateExcel.addEventListener("click", () => downloadSysRatings("excel"));


// --- AUTO-REFRESH CODE ---
// Tawagin agad sa page load
fetchRatingsData();
// Mag-auto refresh every 5 seconds
setInterval(fetchRatingsData, 5000);


// 7. Report Monitoring
// 7. Report Monitoring
// =======================

let unreadCount = 0;

function fetchReportsData() {
    fetch("../PHP/get_reports_data.php")
        .then(res => res.json())
        .then(data => {
            const listContainer = document.getElementById("report-user-list");
            if (!listContainer) return;

            unreadCount = 0;
            renderReportList(data.received || [], listContainer);
        })
        .catch(() => {
            const listContainer = document.getElementById("report-user-list");
            if (listContainer) {
                listContainer.innerHTML = "<p class='no-reports-message'>Failed to load reports.</p>";
            }
        });
}

function renderReportList(data, container, isSent = false) {
    if (!container) return;

    container.innerHTML = '';
    if (!Array.isArray(data) || data.length === 0) {
        container.innerHTML = '<p class="no-reports-message">No reports to show.</p>';
    } else {
        data.forEach(report => {
            const reportItem = document.createElement('div');
            reportItem.className = isSent ? 'report-item sent-report-item' : 'report-item';

            reportItem.innerHTML = `
    ${!isSent ? `<input type="checkbox" class="report-checkbox" data-id="${report.id}"
        ${report.selected ? 'checked' : ''}>` : ''}
    <div class="report-user-info" data-id="${report.id}">
        <div class="report-user-name ${report.is_read ? 'read' : ''}">${report.user}</div>
        <div class="report-reason"><strong>Reason:</strong> ${report.reason || "—"}</div>
        <div class="report-date">${report.date}</div>
    </div>
`;


            reportItem.addEventListener('click', (e) => {
                if (e.target.classList.contains("report-checkbox")) return;
                showReportDetail(report);
            });

            container.appendChild(reportItem);
            if (!isSent) unreadCount++;
        });
    }
}

// ===================
// UNARCHIVE REPORTS
// ===================
const unarchiveBtn = document.getElementById("unarchive-selected-btn");
if (unarchiveBtn) {
    unarchiveBtn.addEventListener("click", () => {
        const checked = document.querySelectorAll(".archived-checkbox:checked");
        if (checked.length === 0) {
            alert("No archived reports selected.");
            return;
        }

        if (!confirm("Unarchive selected reports?")) return;

        const ids = Array.from(checked).map(cb => cb.dataset.id);

        fetch("../PHP/unarchive_report.php", {
            method: "POST",
            body: new URLSearchParams({ ids: ids.join(",") }),
            headers: { "Content-Type": "application/x-www-form-urlencoded" }
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                alert("Reports unarchived successfully.");
                fetchArchivedReports();
                fetchReportsData();
            } else {
                alert(data.message || "Failed to unarchive.");
            }
        })
        .catch(err => console.error("Unarchive error:", err));
    });
}

// ===================
// RENDER ARCHIVE LIST
// ===================
function renderArchivedList(data, container) {
    if (!container) return;

    container.innerHTML = '';
    if (!Array.isArray(data) || data.length === 0) {
        container.innerHTML = '<p class="no-reports-message">No archived reports.</p>';
    } else {
        data.forEach(report => {
            const reportItem = document.createElement('div');
            reportItem.className = 'report-item';
            reportItem.style.display = "flex";
            reportItem.style.alignItems = "flex-start";
            reportItem.style.gap = "10px";
            reportItem.style.padding = "6px 0";
            reportItem.style.borderBottom = "1px solid #eee";

            reportItem.innerHTML = `
                <input type="checkbox" class="archived-checkbox" data-id="${report.id}" 
                    style="margin-top:4px; transform:scale(1.2); cursor:pointer;">
                <div class="report-user-info">
                    <div class="report-user-name read">${report.user}</div>
                    <div class="report-date" style="font-size:12px; color:#666;">${report.date}</div>
                </div>
            `;
            container.appendChild(reportItem);
        });
    }
}

// ===================
// SENT REPORTS
// ===================
function renderSentList(data, container) {
    if (!container) return;

    container.innerHTML = '';
    if (!Array.isArray(data) || data.length === 0) {
        container.innerHTML = '<p class="no-reports-message">No sent reports.</p>';
    } else {
        data.forEach(report => {
            const item = document.createElement('div');
            item.className = 'sent-report-item';
            item.innerHTML = `
                <div class="report-user-info">
                    <div><strong>User:</strong> ${report.user}</div>
                    <div><strong>Action:</strong> ${report.action}</div>
                    <div><strong>Notes:</strong> ${report.notes}</div>
                    <div class="report-date">${report.date}</div>
                </div>
            `;
            container.appendChild(item);
        });
    }
}

function showReportDetail(report) {
    console.log("🟢 Showing report detail:", report); // 👈 debug

    // Toggle visibility
    document.getElementById("report-monitoring-container").classList.add("hidden");
    document.getElementById("report-detail-container").classList.remove("hidden");

    // ✅ Display full report info
    document.getElementById("report-detail-title").textContent = `Report from: ${report.from}`;
    document.getElementById("reported-message").innerHTML = `
        <p><strong>Reporter :</strong> ${report.from}</p>
        <p><strong>Reported :</strong> ${report.to}</p>
        <p><strong>Reason :</strong> ${report.reason}</p>
        <p><strong>Message :</strong> ${report.message}</p>
    `;

    // ✅ Show recommended action based on reason
    const recommendationBox = document.getElementById("recommendation-box");
    if (recommendationBox) {
        let recommendation = "";
        switch ((report.reason || "").toLowerCase()) {
            case "scamming":
            case "fraudulent transaction":
                recommendation = "🚫 Serious offense — recommend Permanent Ban.";
                break;
            case "fake listing":
            case "misleading post":
                recommendation = "⚠️ Moderate — suggest Temporary Ban (7 days).";
                break;
            case "harassment":
            case "offensive behavior":
                recommendation = "⚠️ Mild–Moderate — Temporary Ban (7 days) or warning if first offense.";
                break;
            case "spam":
                recommendation = "ℹ️ Minor — issue Warning, Permanent if repeated 3 times.";
                break;
            case "inappropriate content":
                recommendation = "🚫 Inappropriate content — Temporary or Permanent depending on severity.";
                break;
            default:
                recommendation = "🔍 Review details and decide manually.";
        }
        recommendationBox.textContent = recommendation;
    }

    // ✅ Review notes & buttons (your original code)
    const notesField = document.getElementById("review-notes");
    notesField.value = "";
    notesField.disabled = !!report.archived;

    const tempBtn = document.getElementById("temporary-btn");
    const permBtn = document.getElementById("permanent-btn");

    if (!tempBtn || !permBtn) {
        console.error("❌ Ban buttons not found in DOM");
        return;
    }

    if (report.archived) {
        tempBtn.disabled = true;
        permBtn.disabled = true;
    } else {
        tempBtn.disabled = false;
        permBtn.disabled = false;

        tempBtn.onclick = () => {
            if (confirm("Apply temporary ban (7 days) to this user?")) {
                applyBan(report.to_id, "temporary", 7, report.id);
            }
        };

        permBtn.onclick = () => {
            if (confirm("Apply permanent ban to this user?")) {
                applyBan(report.to_id, "permanent", null, report.id);
            }
        };
    }

    // ✅ Back button
    const backBtn = document.getElementById("back-to-reports-btn");
    if (backBtn) {
        backBtn.onclick = () => {
            document.getElementById("report-detail-container").classList.add("hidden");
            document.getElementById("report-monitoring-container").classList.remove("hidden");
        };
    }
}

// ===================
// APPLY BAN FUNCTION
// ===================
function applyBan(userId, type, days, reportId) {
    const notesField = document.getElementById("review-notes");
    const reviewer_notes = notesField ? notesField.value.trim() : "";

    fetch("../PHP/admin_ban.php", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            user_id: userId,
            type: type,
            days: days || "",
            report_id: reportId,
            reviewer_notes: reviewer_notes
        })
    })
    .then(res => res.json())
   .then(data => {
    console.log("📡 Ban response:", data);
    if (data.success) {
        alert("✅ " + data.message);

        // 🔹 Disable buttons if already banned
        if (data.message.includes("already banned")) {
            document.getElementById("temporary-btn").disabled = true;
            document.getElementById("permanent-btn").disabled = true;
        }

        // balik sa monitoring view
        document.getElementById("report-detail-container").classList.add("hidden");
        document.getElementById("report-monitoring-container").classList.remove("hidden");

        // refresh lists
        fetchReportsData();
        fetchArchivedReports();
    } else {
        alert("❌ Failed: " + (data.message || "Unknown error"));
    }
})
    .catch(err => {
        console.error("Ban error:", err);
        alert("⚠️ Error applying ban. Check console for details.");
    });
}

// ===================
// SELECT ALL TOGGLE
// ===================
const selectAllIcon = document.getElementById("select-all-icon");
if (selectAllIcon) {
    selectAllIcon.addEventListener("click", () => {
        const checkboxes = document.querySelectorAll(".report-checkbox");
        const isChecked = selectAllIcon.dataset.state === "checked";

        checkboxes.forEach(cb => cb.checked = !isChecked);

        selectAllIcon.dataset.state = isChecked ? "unchecked" : "checked";
        selectAllIcon.innerHTML = isChecked
            ? '<i class="fa-regular fa-square"></i>'
            : '<i class="fa-solid fa-square-check"></i>';
    });
}

// ===================
// MARK AS READ
// ===================
const markReadIcon = document.getElementById("marks-as-read-icon");
if (markReadIcon) {
    markReadIcon.addEventListener("click", () => {
        const checkedReports = document.querySelectorAll(".report-checkbox:checked");
        if (checkedReports.length === 0) return;

        const ids = Array.from(checkedReports).map(cb => cb.dataset.id);

        fetch("../PHP/mark_as_read.php", {
            method: "POST",
            body: new URLSearchParams({ ids: ids.join(",") }),
            headers: { "Content-Type": "application/x-www-form-urlencoded" }
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                checkedReports.forEach(cb => {
                    const reportName = cb.closest(".report-item").querySelector(".report-user-name");
                    if (reportName) reportName.classList.add("read");
                    cb.checked = false;
                });

                selectAllIcon.dataset.state = "unchecked";
                selectAllIcon.innerHTML = '<i class="fa-regular fa-square"></i>';

                updateSentCounter();
            } else {
                alert(data.message);
            }
        })
        .catch(err => console.error("Mark as read error:", err));
    });
}

// ===================
// ARCHIVE REPORTS
// ===================
const archiveIcon = document.getElementById("archive-icon");
if (archiveIcon) {
    archiveIcon.addEventListener("click", () => {
        const checkedReports = document.querySelectorAll(".report-checkbox:checked");
        if (checkedReports.length === 0) {
            alert("No reports selected.");
            return;
        }

        if (!confirm("Move selected reports to Archive?")) return;

        const ids = Array.from(checkedReports).map(cb => cb.dataset.id);

        fetch("../PHP/archive_report.php", {
            method: "POST",
            body: new URLSearchParams({ ids: ids.join(",") }),
            headers: { "Content-Type": "application/x-www-form-urlencoded" }
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                checkedReports.forEach(cb => {
                    const item = cb.closest(".report-item");
                    if (item) item.remove();
                });

                selectAllIcon.dataset.state = "unchecked";
                selectAllIcon.innerHTML = '<i class="fa-regular fa-square"></i>';

                alert("Reports archived successfully.");
            } else {
                alert(data.message || "Archive failed.");
            }
        })
        .catch(err => console.error("Archive error:", err));
    });
}

// ===================
// UPDATE SENT COUNTER
// ===================
function updateSentCounter() {
    const unread = document.querySelectorAll(".report-user-name:not(.read)").length;
    const counter = document.getElementById("sent-message-count");
    if (counter) counter.textContent = unread;
}

// ===================
// FETCH ARCHIVED
// ===================
function fetchArchivedReports() {
    fetch("../PHP/get_archived_reports.php")
        .then(res => res.json())
        .then(data => {
            const container = document.getElementById("archived-report-list");
            if (container) renderArchivedList(data || [], container);
        })
        .catch(() => {
            const container = document.getElementById("archived-report-list");
            if (container) {
                container.innerHTML = "<p class='no-reports-message'>Failed to load archived reports.</p>";
            }
        });
}

// ===================
// AUTO REFRESH
// ===================
fetchReportsData();
fetchArchivedReports();

setInterval(fetchReportsData, 5000);
setInterval(fetchArchivedReports, 5000);


// 8. Reported History
function fetchReportedHistory() {
    const m = document.getElementById("historyFilterMonth")?.value || "all";
    const y = document.getElementById("historyFilterYear")?.value || "";

    fetch(`../PHP/get_reported_history.php?month=${encodeURIComponent(m)}&year=${encodeURIComponent(y)}`)
        .then(res => res.json())
        .then(data => {
            renderReportedHistory(data || []);
        })
        .catch(() => {
            document.getElementById("reported-history-list").innerHTML = 
                "<tr><td colspan='5' style='text-align:center;'>Failed to load history.</td></tr>";
        });
}

let reportedHistoryData = [];  
let reportedHistoryPage = 1;  

function renderReportedHistory(data) {
    reportedHistoryData = data; // store all data
    reportedHistoryPage = 1;    // reset page
    renderReportedHistoryTable();
}

function renderReportedHistoryTable() {
    const tableBody = document.getElementById("reported-history-list");
    const entries = parseInt(document.getElementById("historyEntriesPerPage").value) || 10;

    const start = (reportedHistoryPage - 1) * entries;
    const end = start + entries;
    const pageData = reportedHistoryData.slice(start, end);

    tableBody.innerHTML = "";

    if (!pageData.length) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No reported history found.</td></tr>`;
        document.getElementById("historyPagination").innerHTML = "";
        return;
    }

    pageData.forEach((row, index) => {
  const tr = document.createElement("tr");
  tr.style.borderBottom = "1px solid #f1f5f9";

  tr.innerHTML = `
    <td style="padding:8px; text-align:center; color:#555;">${start + index + 1}</td>
    <td style="padding:8px;">${row.reporter}</td>
    <td style="padding:8px;">${row.reported}</td>
    <td style="padding:8px; white-space:nowrap;">${row.date}</td>
    <td style="padding:8px;">
      <div><strong>${row.reason || "—"}</strong></div>
      ${row.message ? `<div style="color:#555; font-size:0.9em; margin-top:2px;">${row.message}</div>` : ""}
    </td>
    <td style="padding:8px; color:#111;">${row.action || "Pending"}</td>
    <td style="padding:8px; white-space:nowrap;">${row.date_action || "N/A"}</td>
  `;

  tableBody.appendChild(tr);
});


    renderReportedHistoryPagination(entries);
}

function renderReportedHistoryPagination(entries) {
    const totalPages = Math.ceil(reportedHistoryData.length / entries);
    const paginationDiv = document.getElementById("historyPagination");
    paginationDiv.innerHTML = "";

    if (totalPages <= 1) return;

    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");
        btn.textContent = i;
        btn.style.cssText = `
            padding:4px 8px;
            margin:0 2px;
            border:1px solid #ccc;
            background:${i === reportedHistoryPage ? "#38b449" : "#fff"};
            color:${i === reportedHistoryPage ? "#fff" : "#000"};
            border-radius:4px;
            cursor:pointer;
        `;
        btn.addEventListener("click", () => {
            reportedHistoryPage = i;
            renderReportedHistoryTable();
        });
        paginationDiv.appendChild(btn);
    }
}


// --- Apply filter ---
document.getElementById("applyHistoryFilter")?.addEventListener("click", fetchReportedHistory);

// --- CSV Download ---
document.getElementById("downloadHistoryCSV").addEventListener("click", () => {
    downloadTableAsCSV("reportedHistoryTable", "Reported_History.csv");
});

// --- Excel Download ---
document.getElementById("downloadHistoryExcel").addEventListener("click", () => {
    downloadTableAsExcel("reportedHistoryTable", "Reported_History.xls");
});

// Change entries per page
document.getElementById("historyEntriesPerPage")?.addEventListener("change", () => {
    reportedHistoryPage = 1;
    renderReportedHistoryTable();
});

function downloadTableAsCSV(tableId, filename) {
    const rows = document.querySelectorAll(`#${tableId} tr`);
    let csv = [];

    rows.forEach(row => {
        let cols = row.querySelectorAll("td, th");
        let data = [];
        cols.forEach(col => data.push(col.innerText.replace(/,/g, "")));
        csv.push(data.join(","));
    });

    const csvFile = new Blob([csv.join("\n")], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(csvFile);
    link.download = filename;
    link.click();
}

function downloadTableAsExcel(tableId, filename) {
    const table = document.getElementById(tableId).outerHTML;
    const blob = new Blob([table], { type: "application/vnd.ms-excel" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
}

// ===== MANAGE USER ACCOUNT =====
let manageUsers = [];

function fetchManageUsers() {
  fetch('../PHP/manage_users_get.php')
    .then(r => r.json())
    .then(j => {
      if (!j.success) {
        document.getElementById('manage-user-list').innerHTML =
          `<tr><td colspan="2" style="padding:10px; color:#dc2626;">${j.message || 'Failed to fetch users'}</td></tr>`;
        return;
      }
      manageUsers = j.data || [];
      renderManageUsers();
    })
    .catch(err => {
      console.error(err);
      document.getElementById('manage-user-list').innerHTML =
        `<tr><td colspan="2" style="padding:10px; color:#dc2626;">Network error.</td></tr>`;
    });
}

function renderManageUsers() {
  const tbody = document.getElementById('manage-user-list');
  tbody.innerHTML = '';

  if (!manageUsers.length) {
    tbody.innerHTML = `<tr><td colspan="2" style="padding:10px;">No users found.</td></tr>`;
    return;
  }

  manageUsers.forEach(u => {
    const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim() || '(No name)';
    const email = u.email || '';

    tbody.innerHTML += `
      <tr>
        <td style="padding:6px;">
          <button class="updBtn" data-id="${u.id}" data-email="${email}"
            style="padding:4px 8px; background:#2563eb; color:#fff; border:none; border-radius:4px; cursor:pointer; margin-right:6px;">
            Update
          </button>
          <button class="delBtn" data-id="${u.id}" data-name="${fullName}" data-email="${email}"
            style="padding:4px 8px; background:#dc2626; color:#fff; border:none; border-radius:4px; cursor:pointer;">
            Delete
          </button>
        </td>
        <td style="padding:6px; text-align:right;">
          <div style="font-weight:600;">${fullName}</div>
          <div style="color:#6b7280; font-size:12px;">${email}</div>
        </td>
      </tr>
    `;
  });
}

// ==== Modals helpers
function show(el) { el.style.display = 'flex'; }
function hide(el) { el.style.display = 'none'; }

// ==== Add User
document.getElementById('addUserBtn').addEventListener('click', () => {
  document.getElementById('add_email').value = '';
  document.getElementById('add_password').value = '';
  document.getElementById('addUserMsg').textContent = '';
  show(document.getElementById('addUserModal'));
});

document.getElementById('addCancelBtn').addEventListener('click', () => {
  hide(document.getElementById('addUserModal'));
});

document.getElementById('addSaveBtn').addEventListener('click', () => {
  const email = document.getElementById('add_email').value.trim();
  const password = document.getElementById('add_password').value;

  const msg = document.getElementById('addUserMsg');
  msg.textContent = '';

  if (!email || !password) {
    msg.style.color = '#dc2626';
    msg.textContent = 'Email at Password ay required.';
    return;
  }

  fetch('../PHP/manage_users_add.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
  .then(r => r.json())
  .then(j => {
    if (!j.success) {
      msg.style.color = '#dc2626';
      msg.textContent = j.message || 'Failed to add user.';
      return;
    }
    msg.style.color = '#16a34a';
    msg.textContent = 'User created successfully.';
    hide(document.getElementById('addUserModal'));
    fetchManageUsers();
  })
  .catch(err => {
    console.error(err);
    msg.style.color = '#dc2626';
    msg.textContent = 'Network error.';
  });
});

// ==== Update User
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('updBtn')) {
    const id = e.target.getAttribute('data-id');
    const email = e.target.getAttribute('data-email');
    document.getElementById('upd_id').value = id;
    document.getElementById('upd_email').value = email || '';
    document.getElementById('upd_password').value = '';
    document.getElementById('updateUserMsg').textContent = '';
    show(document.getElementById('updateUserModal'));
  }
});

document.getElementById('updCancelBtn').addEventListener('click', () => {
  hide(document.getElementById('updateUserModal'));
});

document.getElementById('updSaveBtn').addEventListener('click', () => {
  const id = parseInt(document.getElementById('upd_id').value, 10);
  const email = document.getElementById('upd_email').value.trim();
  const password = document.getElementById('upd_password').value;

  const msg = document.getElementById('updateUserMsg');
  msg.textContent = '';

  if (!id || !email) {
    msg.style.color = '#dc2626';
    msg.textContent = 'ID at Email ay required.';
    return;
  }

  fetch('../PHP/manage_users_update.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, email, password }) // password optional; empty = keep current
  })
  .then(r => r.json())
  .then(j => {
    if (!j.success) {
      msg.style.color = '#dc2626';
      msg.textContent = j.message || 'Failed to update user.';
      return;
    }
    msg.style.color = '#16a34a';
    msg.textContent = 'User updated successfully.';
    hide(document.getElementById('updateUserModal'));
    fetchManageUsers();
  })
  .catch(err => {
    console.error(err);
    msg.style.color = '#dc2626';
    msg.textContent = 'Network error.';
  });
});

document.getElementById('manage-users-link').addEventListener('click', (e) => {
  e.preventDefault();
  // itago iba
  document.querySelectorAll('.chart-content').forEach(el => el.classList.add('hidden'));
  // ipakita manage
  document.getElementById('manage-user-container').classList.remove('hidden');
  fetchManageUsers();
});

// ==== Delete User (confirm pop-up)
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('delBtn')) {
    const id = e.target.getAttribute('data-id');
    const name = e.target.getAttribute('data-name') || '(No name)';
    const email = e.target.getAttribute('data-email') || '';
    document.getElementById('del_id').value = id;
    document.getElementById('del_text').innerHTML = `Delete <b>${name}</b><br><small>${email}</small>?`;
    document.getElementById('deleteUserMsg').textContent = '';
    show(document.getElementById('deleteConfirmModal'));
  }
});

document.getElementById('delCancelBtn').addEventListener('click', () => {
  hide(document.getElementById('deleteConfirmModal'));
});

document.getElementById('delYesBtn').addEventListener('click', () => {
  const id = parseInt(document.getElementById('del_id').value, 10);
  const msg = document.getElementById('deleteUserMsg');
  msg.textContent = '';

  if (!id) {
    msg.style.color = '#dc2626';
    msg.textContent = 'Invalid ID.';
    return;
  }

fetch('../PHP/manage_users_delete.php', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ id })
})
.then(async r => {
  const text = await r.text(); // kunin raw text
  try {
    return JSON.parse(text);   // try convert to JSON
  } catch (err) {
    console.error("Server returned non-JSON:", text);
    throw new Error("Invalid JSON response");
  }
})
.then(j => {
  if (!j.success) {
    msg.style.color = '#dc2626';
    msg.textContent = j.message || 'Failed to delete user.';
    return;
  }
  msg.style.color = '#16a34a';
  msg.textContent = 'User deleted.';
  hide(document.getElementById('deleteConfirmModal'));
  fetchManageUsers();
})
.catch(err => {
  console.error(err);
  msg.style.color = '#dc2626';
  msg.textContent = 'Network error.';
});

});

// === Password eye toggle (Font Awesome, inside textbox right) ===
function attachEyeIcon(inputId){
  const input = document.getElementById(inputId);
  if(!input) return;

  // Huwag mag-duplicate kung na-wrap na
  if(input.parentElement && input.parentElement.classList?.contains('password-wrapper')) return;

  // Wrap the input
  const wrapper = document.createElement('div');
  wrapper.className = 'password-wrapper';
  input.parentNode.insertBefore(wrapper, input);
  wrapper.appendChild(input);

  // Add the eye icon (default: hidden password)
  const eye = document.createElement('i');
  eye.className = 'fa-solid fa-eye-slash toggle-eye pwToggle';
  eye.setAttribute('data-target', inputId);
  eye.setAttribute('aria-label', 'Show password');
  eye.title = 'Show password';
  wrapper.appendChild(eye);

  // Toggle handler
  eye.addEventListener('click', () => {
    const isHidden = input.type === 'password';
    if (isHidden) {
      // show password
      input.type = 'text';
      eye.classList.remove('fa-eye-slash');
      eye.classList.add('fa-eye');
      eye.title = 'Hide password';
      eye.setAttribute('aria-label', 'Hide password');
    } else {
      // hide password
      input.type = 'password';
      eye.classList.remove('fa-eye');
      eye.classList.add('fa-eye-slash');
      eye.title = 'Show password';
      eye.setAttribute('aria-label', 'Show password');
    }
  });
}

// Attach on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  attachEyeIcon('add_password');
  attachEyeIcon('upd_password');
});

// Reset state tuwing bubuksan ang modal
function resetPasswordField(inputId){
  const input = document.getElementById(inputId);
  if(!input) return;
  input.type = 'password';

  const wrapper = input.parentElement;
  const eye = wrapper?.querySelector('.toggle-eye');
  if(eye){
    eye.classList.add('fa-eye-slash'); // default hidden
    eye.classList.remove('fa-eye');
    eye.title = 'Show password';
    eye.setAttribute('aria-label', 'Show password');
  }
}

// integrate sa existing mo (unchanged logic, just call reset)
document.getElementById('addUserBtn').addEventListener('click', () => {
  document.getElementById('add_email').value = '';
  document.getElementById('add_password').value = '';
  document.getElementById('addUserMsg').textContent = '';
  resetPasswordField('add_password');
  show(document.getElementById('addUserModal'));
});

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('updBtn')) {
    const id = e.target.getAttribute('data-id');
    const email = e.target.getAttribute('data-email');
    document.getElementById('upd_id').value = id;
    document.getElementById('upd_email').value = email || '';
    document.getElementById('upd_password').value = '';
    document.getElementById('updateUserMsg').textContent = '';
    resetPasswordField('upd_password');
    show(document.getElementById('updateUserModal'));
  }
});

// ==== Searchbar logic
document.getElementById('manageUserSearch').addEventListener('input', (e) => {
  const q = e.target.value.toLowerCase().trim();
  const filtered = manageUsers.filter(u => {
    const fullName = `${u.first_name || ''} ${u.last_name || ''}`.toLowerCase();
    const email = (u.email || '').toLowerCase();
    return fullName.includes(q) || email.includes(q);
  });
  renderManageUsers(filtered); // ipasa filtered list
});

// adjust render function para tumanggap ng optional list
function renderManageUsers(list) {
  const tbody = document.getElementById('manage-user-list');
  tbody.innerHTML = '';

  const data = list || manageUsers;

  if (!data.length) {
    tbody.innerHTML = `<tr><td colspan="2" style="padding:10px;">No users found.</td></tr>`;
    return;
  }

  data.forEach(u => {
    const fullName = `${u.first_name || ''} ${u.last_name || ''}`.trim() || '(No name)';
    const email = u.email || '';

    tbody.innerHTML += `
      <tr>
        <td style="padding:6px;">
          <button class="updBtn" data-id="${u.id}" data-email="${email}"
            style="padding:4px 8px; background:#2563eb; color:#fff; border:none; border-radius:4px; cursor:pointer; margin-right:6px;">
            Update
          </button>
          <button class="delBtn" data-id="${u.id}" data-name="${fullName}" data-email="${email}"
            style="padding:4px 8px; background:#dc2626; color:#fff; border:none; border-radius:4px; cursor:pointer;">
            Delete
          </button>
        </td>
        <td style="padding:6px; text-align:right;">
          <div style="font-weight:600;">${fullName}</div>
          <div style="color:#6b7280; font-size:12px;">${email}</div>
        </td>
      </tr>
    `;
  });
}


// Optional: auto-load kapag binuksan ang section
// tawagin mo to kapag pinapakita mo ang #manage-user-container
// o sa page load kung default na visible.
fetchManageUsers();









