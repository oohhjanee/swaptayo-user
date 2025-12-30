document.addEventListener('DOMContentLoaded', function () {
    console.log("✅ tradeActivity.js loaded!");

    const pendingListDiv = document.getElementById('pending-list');
    const completedListDiv = document.getElementById('completed-list');
    const userRatingModal = document.getElementById('userRatingModal');
    const userStars = userRatingModal.querySelectorAll('.user-star');
    const submitUserRatingBtn = document.getElementById('submitUserRating');

    // 🔹 Tabs
    const tabPending = document.getElementById("tab-pending");
    const tabCompleted = document.getElementById("tab-completed");

    let ratingPending = false; // 🔸 para malaman kung may ongoing rating

    let selectedUserRating = 0;
    let currentTransactionId = null;
    let currentRateeId = null;
    let CURRENT_USER_ID = null; 

    // 🚀 Load transactions
    async function loadTransactions() {
        try {
            const res = await fetch('https://swaptayo.com/PHP/get_transactions.php', { credentials: "include" });
            const data = await res.json();
            console.log("👉 Transactions response:", data);

            pendingListDiv.innerHTML = '';
            completedListDiv.innerHTML = '';

            if (!data.success || data.transactions.length === 0) {
                pendingListDiv.innerHTML = '<div class="no-items-message">No pending transactions.</div>';
                completedListDiv.innerHTML = '<div class="no-items-message">No completed transactions.</div>';
                return;
            }

            data.transactions.forEach(trans => {
                let otherUser = (trans.sender_id == CURRENT_USER_ID)
                    ? { id: trans.receiver_id, name: trans.receiver_name, pic: trans.receiver_pic }
                    : { id: trans.sender_id, name: trans.sender_name, pic: trans.sender_pic };

                let ratingText = "";
                if (trans.other_user_avg_rating !== null) {
                    ratingText = `<div class="user-rating text-sm text-yellow-500">⭐ ${trans.other_user_avg_rating}/5</div>`;
                }

                const tradeItem = document.createElement('div');
                tradeItem.classList.add('trade-item');
                tradeItem.innerHTML = `
                    <div class="flex items-center gap-4 w-full p-3 bg-white rounded shadow">
                        <div class="profile-pic-placeholder w-12 h-12 rounded-full overflow-hidden">
                            <img src="${otherUser.pic || '../IMAGE/default.png'}" alt="Profile" class="w-full h-full object-cover">
                        </div>
                        <div class="flex-1">
                            <div class="requester-name font-semibold">${otherUser.name}</div>
                            <div class="status-badge ${trans.status === 'pending' ? 'status-pending' : 'status-done'}">
                                ${trans.status}
                            </div>
                            ${ratingText}
                        </div>
                        ${trans.status === 'pending' 
                            ? `<button class="done-btn bg-blue-500 text-white px-3 py-1 rounded"
                                    data-id="${trans.id}" 
                                    data-ratee="${otherUser.id}">Done</button>` 
                            : ''}
                    </div>
                `;

                if (trans.status === 'pending') {
                    pendingListDiv.appendChild(tradeItem);
                } else {
                    completedListDiv.appendChild(tradeItem);
                }
            });

            // ✅ Attach Done button logic
            document.querySelectorAll('.done-btn').forEach(btn => {
                btn.addEventListener('click', async function () {
                    currentTransactionId = this.dataset.id;
                    currentRateeId = this.dataset.ratee;

                    const res = await fetch('https://swaptayo.com/PHP/complete_transaction.php', {
                        
                        
                        method: 'POST',
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        body: new URLSearchParams({ transaction_id: currentTransactionId })
                    });
                    const result = await res.json();
if (result.success) {
    console.log("✅ Transaction marked as complete. Showing rating modal...");
    // Show rating modal — wag mag logout o refresh agad
    ratingPending = true; // flag para hindi ma-logout habang nagra-rate
    selectedUserRating = 0;
    userStars.forEach(s => s.classList.remove('selected'));
    userRatingModal.classList.remove('hidden');
} else {
    alert('Error: ' + result.message);
}

                });
            });

        } catch (err) {
            console.error(err);
            pendingListDiv.innerHTML = '<div class="error-message">Failed to load transactions.</div>';
            completedListDiv.innerHTML = '';
        }
    }

    // ⭐ User star click
    userStars.forEach(star => {
        star.addEventListener('click', function () {
            selectedUserRating = parseInt(this.dataset.value);
            userStars.forEach(s => s.classList.remove('selected'));
            userStars.forEach(s => {
                if (parseInt(s.dataset.value) <= selectedUserRating) {
                    s.classList.add('selected');
                }
            });
        });
    });

    // 📌 Submit user rating
    submitUserRatingBtn.addEventListener('click', async function () {
        if (!selectedUserRating) {
            alert('Please select a rating.');
            return;
        }
        const res = await fetch('https://swaptayo.com/PHP/saveuser_ratings.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                transaction_id: currentTransactionId,
                ratee_id: currentRateeId,
                rating: selectedUserRating
            })
        });
        const data = await res.json();
if (data.success) {
    alert('✅ Thanks for rating this user!');
    ratingPending = false; // tapos na mag-rate, pwede na mag logout
    userRatingModal.classList.add('hidden');
    loadTransactions(); // refresh transactions after rating
} else {
    alert('Error: ' + data.message);
}

    });

    // 🚀 Init
    async function init() {
        try {
            const res = await fetch('https://swaptayo.com/PHP/get_current_user.php', { credentials: "include" });
            const data = await res.json();
            if (data.success) {
                CURRENT_USER_ID = data.user_id;
                loadTransactions();
            } else {
                pendingListDiv.innerHTML = '<div class="error-message">Please login first.</div>';
            }
        } catch (err) {
            console.error(err);
        }
    }
    init();

    // === Tabs toggle ===
    tabPending.addEventListener("click", () => {
        pendingListDiv.classList.remove("hidden");
        completedListDiv.classList.add("hidden");
        tabPending.classList.add("border-b-4", "border-yellow-500");
        tabCompleted.classList.remove("border-b-4", "border-green-500");
    });

    tabCompleted.addEventListener("click", () => {
        completedListDiv.classList.remove("hidden");
        pendingListDiv.classList.add("hidden");
        tabCompleted.classList.add("border-b-4", "border-green-500");
        tabPending.classList.remove("border-b-4", "border-yellow-500");
    });

// 🧹 Logout function
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('https://swaptayo.com/PHP/logout.php', {
                method: 'POST',
                credentials: 'include'
            });
            const data = await res.json();

            if (data.success) {
                alert('You have been logged out.');
                window.location.href = '../HTML/login.html';
            } else {
                alert('Logout failed: ' + data.message);
            }
        } catch (err) {
            console.error('Logout error:', err);
            alert('Something went wrong while logging out.');
        }

        
    
    });
}
 // --- NOTIFICATION BADGE (create once) ---
    const bellIconWrapper = document.querySelector('.nav-icons .fa-bell').parentElement;
    if (bellIconWrapper) {
        bellIconWrapper.style.position = 'relative';
        const notifBadge = document.createElement('span');
        notifBadge.id = 'notif-badge';
        notifBadge.style.cssText = `
            background:red;
            color:white;
            border-radius:50%;
            padding:2px 6px;
            font-size:12px;
            position:absolute;
            top:0;
            right:0;
            display:none;
        `;
        bellIconWrapper.appendChild(notifBadge);
    }

    // --- NOTIFICATION ICON redirect ---
    const notifIcon = document.querySelector('.nav-icons .fa-bell').parentElement;
    if (notifIcon) {
        notifIcon.addEventListener('click', function () {
            window.location.href = '../HTML/notifications.html';
        });
    }

    // --- LOAD NOTIFICATION COUNT ---
async function loadNotifCount() {
    try {
        const res = await fetch('/PHP/get_notifications.php', { credentials: 'include' });
        const data = await res.json();
        if (data.success && typeof data.unread_count !== "undefined") {
            const notifBadge = document.getElementById("notif-badge");
            if (notifBadge) {
                if (data.unread_count > 0) {
                    notifBadge.textContent = data.unread_count;
                    notifBadge.style.display = "inline-block";
                } else {
                    notifBadge.style.display = "none";
                }
            }
        }
    } catch (err) {
        console.error("❌ Failed to load notif count:", err);
    }
}

// tawagin agad after init()
loadNotifCount();

});
