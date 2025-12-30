document.addEventListener('DOMContentLoaded', function() {
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    const tradeActivitySections = document.querySelectorAll('.trade-activity-section');

    const transactionsListDiv = document.getElementById('transactions-list');
    // --- Data Management (using localStorage for persistence) ---
    let serviceRequests = JSON.parse(localStorage.getItem('serviceRequests')) || [
        { id: 'req_001', requester: 'JUSTIN ALMARIO', requesterPic: 'https://via.placeholder.com/40/007bff/FFFFFF?text=JA', service: 'Video Editing', status: 'pending' },
        { id: 'req_002', requester: 'MARIA SANTOS', requesterPic: 'https://via.placeholder.com/40/FF5733/FFFFFF?text=MS', service: 'Photography Event', status: 'pending' },
        { id: 'req_003', requester: 'JOHN DOE', requesterPic: 'https://via.placeholder.com/40/33FF57/FFFFFF?text=JD', service: 'Graphic Design', status: 'pending' }
    ];

    let currentTransactions = JSON.parse(localStorage.getItem('currentTransactions')) || [];

    // Helper to save data to localStorage
    function saveData() {
        localStorage.setItem('serviceRequests', JSON.stringify(serviceRequests));
        localStorage.setItem('currentTransactions', JSON.stringify(currentTransactions));
    }

    // --- Section Navigation Logic ---
    function showSection(sectionId) {
        tradeActivitySections.forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none';
        });
        const activeSection = document.getElementById(sectionId);
        if (activeSection) {
            activeSection.classList.add('active');
            activeSection.style.display = 'block';
        }
        // Re-render lists when a section is shown to ensure fresh data
        renderTransactions();
    }

    sidebarItems.forEach(item => {
        item.addEventListener('click', function(event) {
            event.preventDefault();

            sidebarItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');

            const targetSectionId = this.dataset.section + '-section';
            showSection(targetSectionId);
        });
    });

    // Initialize: Show the 'Request Service' section by default on page load
   const initialActiveSidebarItem = document.querySelector('.sidebar-item[data-section="transaction"]');
    if (initialActiveSidebarItem) {
        initialActiveSidebarItem.classList.add('active');
        showSection(initialActiveSidebarItem.dataset.section + '-section');
    }

    // --- Rendering Functions for each list ---


    function renderTransactions() {
        transactionsListDiv.innerHTML = ''; // Clear existing content
        const activeTransactions = currentTransactions.filter(trans => trans.status === 'in-progress');

        if (activeTransactions.length === 0) {
            transactionsListDiv.innerHTML = '<div class="no-items-message">No active transactions.</div>';
            return;
        }

        activeTransactions.forEach(transaction => {
            const transactionItem = document.createElement('div');
            transactionItem.classList.add('trade-item');
            const statusBadgeClass = transaction.finalStatus ? `status-${transaction.finalStatus.toLowerCase()}` : '';
            transactionItem.innerHTML = `
                <div class="requester-info">
                    <div class="profile-pic-placeholder">
                        <img src="${transaction.requesterPic}" alt="Requester Profile">
                    </div>
                    <div>
                        <div class="requester-name">Trade by ${transaction.requester}</div>
                        <div class="service-name">${transaction.service}</div>
                    </div>
                </div>
                <div class="actions">
                    <div class="status-badge ${statusBadgeClass}">${transaction.finalStatus || 'In Progress'}</div>
                </div>
            `;
            transactionsListDiv.appendChild(transactionItem);
        });
    }


    // --- Event Listeners for Actions ---

    // Initial render when the page loads
    renderTransactions();
});
    const logoutLink = document.getElementById("logout-link");
    const ratingModal = document.getElementById("ratingModal");
    const closeModal = ratingModal.querySelector(".close");
    const submitRatingBtn = document.getElementById("submitRating");
    const stars = ratingModal.querySelectorAll(".star");
    let selectedRating = 0;

    // Star highlight
    stars.forEach(star => {
        star.addEventListener("mouseover", () => highlightStars(star.dataset.value));
        star.addEventListener("mouseout", () => highlightStars(selectedRating));
        star.addEventListener("click", () => { 
            selectedRating = star.dataset.value; 
            highlightStars(selectedRating); 
        });
    });

    function highlightStars(rating) {
        stars.forEach(star => star.classList.toggle("selected", star.dataset.value <= rating));
    }

    // Open modal on logout click
    logoutLink.addEventListener("click", () => {
        ratingModal.classList.remove("hidden");
    });

    // Close modal
    closeModal.addEventListener("click", () => {
        ratingModal.classList.add("hidden");
    });

    // Submit rating then logout
    submitRatingBtn.addEventListener("click", async () => {
        if (selectedRating === 0) {
            alert("Please select a rating!");
            return;
        }

        try {
            // Save rating
     const saveResp = await fetch("/PHP/save_rating.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `rating=${selectedRating}`,
    credentials: "same-origin"
});

const saveData = await saveResp.json();
console.log("Save rating response:", saveData);

if (!saveData.success) {
    alert("Failed to save rating: " + (saveData.message || "Unknown error"));
    return;
}


            // Logout only if save successful
            const logoutResp = await fetch("/PHP/logout.php", { method: "POST" });
            const data = await logoutResp.json();

            if (data.success) {
                window.location.href = "/HTML/login.html";
            } else {
                alert("Logout failed.");
            }

        } catch (err) {
            console.error(err);
            alert("Something went wrong.");
        }
    });

