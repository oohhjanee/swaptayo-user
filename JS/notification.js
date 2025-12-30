document.addEventListener('DOMContentLoaded', function () {
    // --- PROFILE DROPDOWN ---
    const profileDropdownContainer = document.querySelector('.profile-dropdown-container');
    const userIcon = document.querySelector('.user-icon');
    const dropdownMenu = document.querySelector('.dropdown-menu');

    if (profileDropdownContainer && userIcon && dropdownMenu) {
        userIcon.addEventListener('click', function (event) {
            event.stopPropagation();
            dropdownMenu.classList.toggle('hidden');
        });

        document.addEventListener('click', function (event) {
            if (!profileDropdownContainer.contains(event.target)) {
                dropdownMenu.classList.add('hidden');
            }
        });
    }

    // --- LOGOUT FUNCTION ---
    const logoutLink = document.getElementById('logout-link');
    const ratingModal = document.getElementById('ratingModal');
    const closeRating = ratingModal ? ratingModal.querySelector('.close') : null;

    if (logoutLink && ratingModal) {
        logoutLink.addEventListener('click', function (e) {
            e.preventDefault();
            ratingModal.classList.remove('hidden');
        });
    }

    if (closeRating) {
        closeRating.addEventListener('click', () => {
            ratingModal.classList.add('hidden');
        });
    }

    // --- STAR RATING ---
    const stars = document.querySelectorAll('.star');
    let selectedRating = 0;

    stars.forEach(star => {
        star.addEventListener('click', () => {
            selectedRating = star.dataset.value;
            stars.forEach(s => s.classList.remove('selected'));
            stars.forEach(s => {
                if (s.dataset.value <= selectedRating) {
                    s.classList.add('selected');
                }
            });
        });
    });

    const submitBtn = document.getElementById('submitRating');
    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            if (selectedRating > 0) {
                window.location.href = "../HTML/login.html";
            } else {
                alert("Please select a rating before submitting.");
            }
        });
    }

    // --- NOTIFICATIONS LIST ---
    const notifList = document.getElementById('notifList');
    let allNotifications = [];

    // --- CREATE MODAL ---
    const modal = document.createElement('div');
    modal.id = 'notif-modal';
    modal.style.position = 'fixed';
    modal.style.top = '0';
    modal.style.left = '0';
    modal.style.width = '100%';
    modal.style.height = '100%';
    modal.style.backgroundColor = 'rgba(0,0,0,0.5)';
    modal.style.display = 'none';
    modal.style.alignItems = 'center';
    modal.style.justifyContent = 'center';
    modal.style.zIndex = '9999';
    modal.innerHTML = `
        <div style="
            background: #fff; 
            padding: 20px; 
            border-radius: 10px; 
            width: 400px; 
            max-width: 90%;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3);
            position: relative;
        ">
            <span id="close-modal" style="
                position: absolute; 
                top: 10px; 
                right: 15px; 
                cursor: pointer; 
                font-weight: bold;
                font-size: 18px;
            ">×</span>
            <h2 id="modal-title" style="margin-bottom:10px;"></h2>
            <p id="modal-content" style="margin-bottom:10px;"></p>
            <p id="modal-category" style="font-size:12px; color:#555;"></p>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('close-modal').addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // --- RENDER FUNCTION ---
    function renderFilteredNotifications(allNotifs) {
        const filter = document.getElementById('notifFilter').value;
        const search = document.getElementById('notifSearch').value.toLowerCase();
        notifList.innerHTML = '';

        const filtered = allNotifs.filter(notif => {
            let matchFilter = (filter === 'all' || notif.type === filter || notif.status === filter);
            let matchSearch = notif.message.toLowerCase().includes(search) ||
                              (notif.title && notif.title.toLowerCase().includes(search));
            return matchFilter && matchSearch;
        });

        if (filtered.length === 0) {
            notifList.innerHTML = `<p>No notifications found.</p>`;
            return;
        }

        filtered.forEach(notif => {
            let buttonsHtml = '';
            let senderHtml = '';

            if (notif.type === 'announcement') {
                buttonsHtml = `<span style="color:#555; font-size: 14px;">📢 Announcement</span>`;
                senderHtml = `<span>SwapTayo Admin</span>`;
            } else if (notif.type === 'admin_review') {
                buttonsHtml = `<span style="color:#b91c1c; font-weight:600;">⚠️ Admin Action</span>`;
                senderHtml = `<span style="color:#b91c1c;">SwapTayo Admin</span>`;
            } else {
                buttonsHtml = `
                    <button class="accept-btn" data-id="${notif.id}" data-sender="${notif.sender_id}">Accept</button>
                    <button class="decline-btn" data-id="${notif.id}" data-sender="${notif.sender_id}">Decline</button>
                `;
                const profilePic = notif.profile_picture_url && notif.profile_picture_url !== "" ? notif.profile_picture_url : "default.png";
                const firstName = notif.first_name || "User";
                senderHtml = `
                    <img src="${profilePic}" alt="${firstName}" style="width:40px; height:40px; border-radius:50%;">
                    <span style="font-weight: 500;">${firstName}</span>
                `;
            }

            const notifHtml = `
                <div class="notif-item ${notif.status === 'unread' ? 'unread' : ''}" 
                     data-id="${notif.id}" 
                     data-title="${notif.title || ''}" 
                     data-content="${notif.message || ''}" 
                     data-category="${notif.type}" 
                     style="display:flex; align-items:center; justify-content:space-between; padding:10px; border-bottom:1px solid #eee; cursor:pointer;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        ${senderHtml}
                    </div>
                    <div style="display:flex; gap:5px;">
                        ${buttonsHtml}
                    </div>
                </div>
            `;
            notifList.insertAdjacentHTML('beforeend', notifHtml);
        });
    }

    // --- LOAD NOTIFICATIONS ---
    async function loadNotifications() {
        try {
            const response = await fetch('/PHP/get_notifications.php');
            credentials: 'include'
            const data = await response.json();

            if (!data.success) {
                notifList.innerHTML = `<p class="error-message">${data.message}</p>`;
                return;
            }

            allNotifications = data.notifications;
            renderFilteredNotifications(allNotifications);

            // update badge
            if (typeof data.unread_count !== "undefined") {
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

        } catch (error) {
            console.error('Error loading notifications:', error);
            notifList.innerHTML = `<p class="error-message">Failed to load notifications.</p>`;
        }
    }

    // --- CLICK HANDLER (balik working logic) ---
    notifList.addEventListener('click', function(e) {
    const item = e.target.closest('.notif-item');
    if (!item) return;
    if (e.target.tagName === 'BUTTON') return;

    const notifId = item.dataset.id;

    // 🔻 function helper para bawasan agad badge
    function decrementBadge() {
        const notifBadge = document.getElementById("notif-badge");
        if (notifBadge && notifBadge.textContent) {
            let count = parseInt(notifBadge.textContent);
            if (count > 0) {
                notifBadge.textContent = count - 1;
                if (count - 1 === 0) notifBadge.style.display = "none";
            }
        }
    }

    if (item.dataset.category === 'announcement') {
        fetch('/PHP/mark_admin_post_read.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ post_id: notifId })
        })
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                item.classList.remove('unread');
                item.style.fontWeight = 'normal';
                decrementBadge(); // ✅ update badge agad
            }
        });

        document.getElementById('modal-title').innerText = item.dataset.title || "📢 Announcement";
        document.getElementById('modal-content').innerText = item.dataset.content || "No message content.";
        document.getElementById('modal-category').innerText = "Category: Announcement";
        modal.style.display = 'flex';
    }

    if (item.dataset.category === 'admin_review') {
        fetch('/PHP/mark_as_read.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ notification_id: notifId })
        })
        .then(res => res.json())
        .then(result => {
            if (result.success) {
                item.classList.remove('unread');
                item.style.fontWeight = 'normal';
                decrementBadge(); // ✅ update badge agad
            }
        });

        document.getElementById('modal-title').innerText = "⚠️ Admin Review";
        document.getElementById('modal-content').innerText = item.dataset.content || "No details.";
        document.getElementById('modal-category').innerText = "Category: Admin Action";
        modal.style.display = 'flex';
    }
});

// --- EVENT DELEGATION for Accept / Decline ---
notifList.addEventListener('click', async function(e) {
    const acceptBtn = e.target.closest('.accept-btn');
    const declineBtn = e.target.closest('.decline-btn');

    // --- ACCEPT ---
    if (acceptBtn) {
        const notifId = acceptBtn.dataset.id;
        try {
            const res = await fetch('/PHP/accept_trade.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ notification_id: notifId }),
                credentials: 'include'
            });
            const result = await res.json();
            if (result.success) {
                alert(result.message);
                acceptBtn.closest('.notif-item').remove();
                // ✅ redirect sa Trade Activity
                window.location.href = "../HTML/tradeActivity.html";
            } else {
                alert("Error: " + result.message);
            }
        } catch (err) {
            console.error("Error:", err);
            alert("Failed to accept trade.");
        }
    }

    // --- DECLINE ---
    if (declineBtn) {
        const notifId = declineBtn.dataset.id;
        try {
            const res = await fetch('/PHP/decline_trade_request.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ notification_id: notifId })
            });
            const result = await res.json();
            if (result.success) {
                alert("Trade request declined and removed.");
                declineBtn.closest('.notif-item').remove(); // ✅ tanggalin agad sa UI
            } else {
                alert("Error: " + result.message);
            }
        } catch (err) {
            console.error("Error:", err);
            alert("Failed to decline trade.");
        }
    }
});

    // --- FILTER EVENTS ---
    document.getElementById('notifFilter').addEventListener('change', () => {
        renderFilteredNotifications(allNotifications);
    });

    document.getElementById('notifSearch').addEventListener('input', () => {
        renderFilteredNotifications(allNotifications);
    });

    // --- INITIAL LOAD ---
    loadNotifications();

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
});

// --- CHAT SESSION ---
document.addEventListener("DOMContentLoaded", () => {
    const chatUserId = sessionStorage.getItem("chatUserId");
    if (chatUserId) {
        console.log("Chatting with user ID:", chatUserId);
    }
});
