const BASE_URL = "https://swaptayo.com/PHP";


let CURRENT_USER_ID = null;
async function fetchCurrentUser() {
    try {
        const res = await fetch("https://swaptayo.com/PHP/get_user_profile.php", {

            method: "GET",
            credentials: "include" // ✅ para makuha PHPSESSID
        });

        const user = await res.json();
        console.log("Fetched user profile:", user); // 🔍 DEBUG

        if (user.error) {
            throw new Error(user.error);
        }

        CURRENT_USER_ID = user.userId || user.user_id || null;

        if (!CURRENT_USER_ID) {
            throw new Error("User ID missing from response");
        }

        console.log("Homepage logged in as:", CURRENT_USER_ID);
    } catch (err) {
        console.error("Homepage auth error:", err);
        alert("Please log in first.", "error");
    }
}


document.addEventListener('DOMContentLoaded', async function () {
await fetchCurrentUser();  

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

async function updateNotifBadge() {
    try {
        const res = await fetch(`${BASE_URL}/get_notifications.php`, { credentials: "include" });
        const data = await res.json();
        const notifBadge = document.getElementById("notif-badge");

        if (data.success && notifBadge) {
            if (data.unread_count > 0) {
                notifBadge.textContent = data.unread_count;
                notifBadge.style.display = "inline-block";
            } else {
                notifBadge.style.display = "none";
            }
        }
    } catch (err) {
        console.error("Failed to load notif count:", err);
    }
}

// tawagin agad para makita badge
updateNotifBadge();

}

if (!CURRENT_USER_ID) {                  // <- WALANG USER? Hinto na.
  showCustomMessage("Please log in first.", "error");
  return;                                // <- WAG ITULOY ANG IBA
}

// --- Logout + Rating functionality ---
    const logoutLink = document.getElementById("logout-link");
    const ratingModal = document.getElementById("ratingModal");
    const stars = document.querySelectorAll(".star");
    const submitRatingBtn = document.getElementById("submitRating");
    const closeModal = document.querySelector("#ratingModal .close");

    let selectedRating = 0;
 
    if (logoutLink) {
        logoutLink.addEventListener("click", function (e) {
            e.preventDefault();
            ratingModal.classList.remove("hidden");
        });
    }

    stars.forEach(star => {
        star.addEventListener("click", () => {
            selectedRating = star.getAttribute("data-value");
            stars.forEach(s => s.style.color = "#ccc");
            for (let i = 0; i < selectedRating; i++) {
                stars[i].style.color = "gold";
            }
        });
    });
    

    if (submitRatingBtn) {
        submitRatingBtn.addEventListener("click", () => {
            if (selectedRating === 0) {
                alert("Please select a rating before submitting!");
                return;
            }

            fetch(`${BASE_URL}/save_rating.php`, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({ rating: selectedRating })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    return fetch(`${BASE_URL}/logout.php`, { method: "POST" });
                } else {
                    alert("❌ Failed to save rating: " + data.message);
                    throw new Error("Rating not saved");
                }
            })
            .then(res => res.json())
            .then(data => {
                if (data && data.success) {
                    window.location.href = "/HTML/login.html";
                } else {
                    alert("❌ Logout failed. Please try again.");
                }
            })
            .catch(err => {
                console.error("Error:", err);
                alert("⚠ Something went wrong. Try again.");
            });
        });
    }

    if (closeModal) {
        closeModal.addEventListener("click", () => {
            ratingModal.classList.add("hidden");
        });
    }
// <- ito lang ang closing mo, wala nang pangalawang DOMContentLoaded
// <- KUNIN MUNA ANG USER


    const style = document.createElement('style');
    style.textContent = `
    .recommended-badge {
        position: absolute;
        top: 10px;
        right: 10px;
        background-color: #34d399;
        color: white;
        font-size: 0.8rem;
        font-weight: bold;
        padding: 3px 6px;
        border-radius: 4px;
        z-index: 10;
    }

    .frequently-searched {
        background-color: #FF6347;
        color: white;
        font-size: 0.8rem;
        font-weight: bold;
        padding: 3px 6px;
        border-radius: 4px;
        z-index: 10;
    }`;
    document.head.appendChild(style);

    const categoriesContainer = document.getElementById('categoriesContainer');

    // --- Main function to fetch and render the service cards ---
    fetchAndRenderServices(); 
    

    function getCategoryFromURL() {
        const params = new URLSearchParams(window.location.search);
        return params.get('category_id') || 'all';
    }

    async function fetchAndRenderServices(searchTerm = '') { // Pinalitan: May searchTerm parameter na
        let url;
        let method = 'GET';
        let body = null;

        if (searchTerm) {
            url = `${BASE_URL}/search_services.php`;
            method = 'POST';
            body = new URLSearchParams({ service_name: searchTerm });
        } else {
           const categoryId = getCategoryFromURL();
        url = categoryId === 'all' 
            ? `${BASE_URL}/get_homepage_services.php` 
            : `${BASE_URL}/get_services_by_category.php?category_id=${categoryId}`;



        }
        
        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: body
            });
            
            const data = await response.json();

            const gridContainer = document.getElementById('service-cards-grid');
            gridContainer.innerHTML = '';

            if (data.success) {
    // ✅ Update sessionStorage.status gamit ang backend value
    if (data.currentUserStatus) {
        sessionStorage.setItem("status", data.currentUserStatus);
    }
    window.allServices = data.services;
    if (data.services.length > 0) {
        data.services.forEach(service => {
            gridContainer.insertAdjacentHTML('beforeend', createServiceCard(service));
            const btn = document.getElementById(`trade-btn-${service.user_id}`);
            if (btn) {
                checkTradeRequestStatus(service.user_id, btn);
            }
        });
    } else {
        gridContainer.innerHTML = '<p class="placeholder-text">No services found.</p>';
    }
}
        } catch (error) {
            console.error("Error fetching services:", error);
            const gridContainer = document.getElementById('service-cards-grid');
            gridContainer.innerHTML = '<p class="placeholder-text">Error loading services. Please try again later.</p>';
        }
    }

function createServiceCard(service) {
    let badgeHTML = '';

    if (service.badge === 'Recommended') {
        badgeHTML = `<span class="recommended-badge">${service.badge}</span>`;
    } else if (service.badge === 'Frequently Searched') {
        badgeHTML = `<span class="frequently-searched">${service.badge}</span>`;
    }

    return `
    <div class="service-card" data-service-id="${service.user_id}">
        ${badgeHTML}
        <img src="${service.service_banner_url}" alt="${service.user_name} Banner" class="service-background-img">
        <div class="profile-overlay">
            <img src="${service.profile_picture_url}" alt="${service.user_name} Profile" class="profile-pic">
        </div>
        <div class="service-caption">
            ${service.user_name}
        </div>
<div class="item-details">
    <div class="service-tags">
        ${service.user_services_can_offer
          .split(",")
          .map(s => `<span class="service-pill">${s.trim()}</span>`)
          .join(" ")}
    </div>
</div>

        <div class="actions">
           <button class="view-more-btn" data-user-id="${service.user_id}">View More</button>
        </div>
    </div>`;
}



// ✅ Fixed version with temp_ban guard
window.sendTradeRequest = function (userId, btn) {
  console.log("Sending trade request to userId:", userId);

  // 🔹 Case 0: not logged in
  if (!CURRENT_USER_ID) {
    showCustomMessage("Please log in first before sending trade requests.", "error");
    return;
  }

  // 🔹 Case 1: target user temporarily banned
  const targetService = window.allServices?.find(s => s.user_id == userId);
  if (targetService && targetService.account_status === "temp_ban") {
    showCustomMessage("This user is temporarily banned and cannot receive trade requests.", "info");
    return; // 🚫 STOP — don’t send
  }

  // 🔹 Proceed only if not banned
  fetch(`${BASE_URL}/send_trade_request.php`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ receiver_id: userId })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        showCustomMessage("Trade request sent successfully!", "success");

        // 🔔 Update button UI
        if (btn) {
          btn.textContent = "Cancel Request";
          btn.dataset.mode = "cancel";
          btn.dataset.notificationId = data.notification_id;
        }

        // 💬 Connect to chat via socket.io
        const socket = io("https://swaptayo.com:3000", {
          auth: { userId: CURRENT_USER_ID }
        });

        const chat_id = [CURRENT_USER_ID, userId].sort().join("-");
        socket.emit("joinRoom", chat_id);
        socket.emit("chat", {
          chat_id,
          sender_id: CURRENT_USER_ID,
          recipient_id: userId,
          message: "I would like to trade with you"
        });

        // Redirect to chat after 2 seconds
        setTimeout(() => {
          window.location.href = "/HTML/message.html?to=" + userId;
        }, 2000);
      } else {
        showCustomMessage("Failed to send trade request: " + data.message, "error");
      }
    })
    .catch(err => {
      console.error("Error sending request:", err);
      showCustomMessage("Error sending trade request.", "error");
    });
};



// Cancel trade request (unchanged)
window.cancelTradeRequest = function(notificationId, btn) {
    console.log("Cancelling trade request with notificationId:", notificationId);

    fetch(`${BASE_URL}/cancel_trade_request.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ notification_id: notificationId })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showCustomMessage("Trade request cancelled.", "success");

            if (btn) {
                btn.textContent = "Send Trade Request";
                btn.dataset.mode = "send";
                delete btn.dataset.notificationId;
            }
        } else {
            showCustomMessage("Failed to cancel: " + data.message, "error");
        }
    })
    .catch(err => {
        console.error("Error cancelling request:", err);
        showCustomMessage("Error cancelling trade request.", "error");
    });
};

    

    const searchInput = document.querySelector(".search-input");

    if (searchInput) {
        let typingTimer;
        const doneTypingInterval = 500; 

        searchInput.addEventListener("keyup", async function () {
            clearTimeout(typingTimer);
            const searchValue = this.value.trim();

            if (searchValue.length > 0) {
                typingTimer = setTimeout(async () => {
                    // Step 1: Send the search term to be saved in the database
                    const saveResponse = await fetch(`${BASE_URL}/save_search_term.php`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                        body: new URLSearchParams({ service_name: searchValue })
                    });
                    
                    const saveData = await saveResponse.json();
                    if (!saveData.success) {
                        console.error("Failed to save search term:", saveData.message);
                    }
                    
                    // Step 2: Refresh the service cards to show the UPDATED data
                    fetchAndRenderServices(searchValue); // Pinalitan: Ipinasa ang search value
                }, doneTypingInterval);
            } else if (searchValue.length === 0) {
                 fetchAndRenderServices(); 
            }
        });
    }

    function checkTradeRequestStatus(userId, btn) {
        fetch(`${BASE_URL}/get_trade_request_status.php?receiver_id=${userId}`)
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    if (data.status === "unread" || data.status === "pending") {
                        btn.textContent = "Cancel Request";
                        btn.dataset.mode = "cancel";
                        btn.dataset.notificationId = data.notification_id;
                    } else {
                        btn.textContent = "Send Trade Request";
                        btn.dataset.mode = "send";
                        delete btn.dataset.notificationId;
                    }
                }
            })
            .catch(err => console.error("Error checking status:", err));
    }
    // ✅ GLOBAL verification popup functions (place outside other listeners)
// ✅ GLOBAL verification popup functions (place outside other listeners)
function showVerifyPopup() {
  const popup = document.getElementById("verifyPopupModal");
  if (popup) {
    popup.classList.remove("hidden");
    popup.style.display = "flex"; // ✅ make sure visible even if Tailwind hidden
    console.log("✅ Verification popup displayed.");
  } else {
    console.error("❌ verifyPopupModal not found in DOM");
  }
}

document.addEventListener("click", (e) => {
  if (e.target.id === "closeVerifyPopup") {
    const popup = document.getElementById("verifyPopupModal");
    popup.classList.add("hidden");
    popup.style.display = "none";
  }

  if (e.target.id === "goToVerify") {
    const popup = document.getElementById("verifyPopupModal");
    popup.classList.add("hidden");
    popup.style.display = "none";
    window.location.href = "/HTML/verify_account.html";
  }
});


    document.addEventListener("click", function(e) {
    if (e.target.classList.contains("trade-btn")) {
        const btn = e.target;
        

        // 🔹 If button is disabled (NOT VERIFIED), block action
if (btn.disabled) {
    console.log("⚠️ Button disabled — showing verify popup...");
    showVerifyPopup();
    return;
}



        const userId = btn.getAttribute("data-user-id");

        if (btn.dataset.mode === "cancel" && btn.dataset.notificationId) {
            cancelTradeRequest(btn.dataset.notificationId, btn);
        } else {
            sendTradeRequest(userId, btn);
        }
    }
});


    if (categoriesContainer) {
        categoriesContainer.addEventListener('wheel', function (e) {
            if (e.deltaY !== 0) {
                e.preventDefault();
                this.scrollLeft += e.deltaY;
            }
        });
    }

    const filterIcon = document.getElementById('open-filter-modal');
    const filterModalOverlay = document.getElementById('filter-modal-overlay');
    const distanceSlider = document.getElementById('distance-slider');
    const distanceValueDisplay = document.getElementById('distance-value');
    const clearAllFiltersButton = document.getElementById('clear-all-filters');
    const applyFiltersButton = document.getElementById('apply-filters');
    const userLocationDisplay = document.getElementById('user-location');
    const categoriesDropdown = document.getElementById('categories-dropdown');

    if (distanceSlider && distanceValueDisplay) {
        distanceValueDisplay.textContent = `${distanceSlider.value} km`;
    }
// *** START NG BAGONG CODE PARA SA DYNAMIC LOCATION ***
    
    // Function para i-update ang location sa page
    async function updateLocationDisplay() {
        const locationInput = document.getElementById('user_location_input');
        const userLocationDisplay = document.getElementById('user-location');
        
        try {
            const response = await fetch(`${BASE_URL}/get_user_location.php`);

            const data = await response.json();

            if (data.success) {
                const userLocation = data.location;
                // I-set ang value sa input field
                if (locationInput) {
                    locationInput.value = userLocation;
                }
                // I-set ang value sa filter modal display
                if (userLocationDisplay) {
                    userLocationDisplay.textContent = userLocation;
                }
            } else {
                console.error("Failed to fetch user location:", data.message);
                // Fallback kung sakaling hindi makuha
                const defaultLocation = "Location not available";
                 if (locationInput) {
                    locationInput.value = defaultLocation;
                }
                if (userLocationDisplay) {
                    userLocationDisplay.textContent = defaultLocation;
                }
            }
        } catch (error) {
            console.error("Error fetching location:", error);
        }
    }
    
    // Tawagin ang function para i-update ang location pagka-load
    updateLocationDisplay();
    
    // *** END NG BAGONG CODE PARA SA DYNAMIC LOCATION ***
    

   

    if (filterIcon) {
        filterIcon.addEventListener('click', () => {
            if (filterModalOverlay) {
                filterModalOverlay.classList.remove('hidden');
                filterModalOverlay.classList.add('visible');
            }
        });
    }

    if (filterModalOverlay) {
        filterModalOverlay.addEventListener('click', (event) => {
            if (event.target === filterModalOverlay) {
                filterModalOverlay.classList.remove('visible');
                filterModalOverlay.classList.add('hidden');
            }
        });
    }

    if (distanceSlider && distanceValueDisplay) {
    distanceValueDisplay.textContent = `${parseFloat(distanceSlider.value).toFixed(1)} km`;
    distanceSlider.addEventListener('input', () => {
        distanceValueDisplay.textContent = `${parseFloat(distanceSlider.value).toFixed(1)} km`;
    });
}


    if (clearAllFiltersButton) {
    clearAllFiltersButton.addEventListener('click', () => {
        if (distanceSlider) {
            distanceSlider.value = distanceSlider.min;
            if (distanceValueDisplay) {
                distanceValueDisplay.textContent = `${parseFloat(distanceSlider.min).toFixed(1)} km`;
            }
        }
        if (categoriesDropdown) {
            categoriesDropdown.value = 'all';
        }

        // 🔹 Re-fetch services with no filters (original state)
        fetchAndRenderServices();

        showCustomMessage('Filters cleared!', 'info');
        if (filterModalOverlay) {
            filterModalOverlay.classList.remove('visible');
            filterModalOverlay.classList.add('hidden');
        }
    });
}


    if (applyFiltersButton) {
    applyFiltersButton.addEventListener('click', () => {
        const selectedDistance = distanceSlider 
    ? parseFloat(parseFloat(distanceSlider.value).toFixed(1)) 
    : 5;

        const selectedCategory = categoriesDropdown ? categoriesDropdown.value : 'all';

        // Call filter_services.php
        const url = `${BASE_URL}/filter_services.php?maxDistance=${selectedDistance}&category=${selectedCategory}`;

        
        fetch(url)
          .then(res => res.json())
          .then(data => {
            const gridContainer = document.getElementById('service-cards-grid');
            gridContainer.innerHTML = '';
            
            if (data.success && data.services.length > 0) {
                window.allServices = data.services;
                data.services.forEach(service => {
                    gridContainer.insertAdjacentHTML('beforeend', createServiceCard(service));
                });
            } else {
                gridContainer.innerHTML = '<p class="placeholder-text">No services found within this distance/category.</p>';
            }
          })
          .catch(err => console.error("Error filtering services:", err));

        // Close modal
        if (filterModalOverlay) {
            filterModalOverlay.classList.remove('visible');
            filterModalOverlay.classList.add('hidden');
        }
    });
}


    if (categoriesDropdown) {
        categoriesDropdown.addEventListener('change', () => {
            const categoryId = categoriesDropdown.value;
const url = categoryId === 'all' 
    ? `${BASE_URL}/get_homepage_services.php` 
    : `${BASE_URL}/get_services_by_category.php?category_id=${categoryId}`;


            fetch(url)
                .then(res => res.json())
                .then(data => {
                    const gridContainer = document.getElementById('service-cards-grid');
                    gridContainer.innerHTML = '';
                    if (data.success && data.services.length > 0) {
                        window.allServices = data.services;
                        data.services.forEach(service => {
                            gridContainer.insertAdjacentHTML('beforeend', createServiceCard(service));
                        });
                    } else {
                        gridContainer.innerHTML = '<p class="placeholder-text">No services available.</p>';
                    }
                })
                .catch(err => console.error(err));
        });
    }

    function showCustomMessage(message, type) {
        const existingMessageBox = document.querySelector('.custom-message-box');
        if (existingMessageBox) {
            existingMessageBox.remove();
        }

        let msgBox = document.createElement('div');
        msgBox.classList.add('custom-message-box');
        msgBox.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 4px 10px rgba(0,0,0,0.2);
            z-index: 1000;
            text-align: center;
            font-family: 'Inter', sans-serif;
            font-size: 1rem;
            max-width: 300px;
            width: 90%;
            cursor: pointer;
            opacity: 0;
            transition: opacity 0.3s ease-in-out;
        `;

        if (type === 'error') {
            msgBox.style.backgroundColor = '#fef2f2'; 
            msgBox.style.color = '#dc2626'; 
            msgBox.style.border = '1px solid #ef4444'; 
        } else if (type === 'success') {
            msgBox.style.backgroundColor = '#d1fae5'; 
            msgBox.style.color = '#065f46'; 
            msgBox.style.border = '1px solid #34d399'; 
        } else if (type === 'info') {
            msgBox.style.backgroundColor = '#e0f2fe'; 
            msgBox.style.color = '#1e40af'; 
            msgBox.style.border = '1px solid #93c5fd'; 
        }
        
        msgBox.innerHTML = `<p class="mb-2">${message.replace(/\n/g, '<br>')}</p><small>Click to close</small>`;
        document.body.appendChild(msgBox);

        setTimeout(() => { msgBox.style.opacity = '1'; }, 10); 
        msgBox.onclick = () => msgBox.remove();
        setTimeout(() => {
            if (msgBox.parentNode) {
                msgBox.style.opacity = '0';
                msgBox.addEventListener('transitionend', () => msgBox.remove(), { once: true });
            }
        }, 3000);
    }

    if (sessionStorage.getItem("refreshBadge") === "1") {
        updateNotifBadge();
        sessionStorage.removeItem("refreshBadge");
    }
});

function renderStars(rating) {
    if (!rating || rating === "N/A") {
        return "N/A";
    }

    let value = parseFloat(rating);
    if (isNaN(value)) return "N/A";

    let stars = "";
    for (let i = 1; i <= 5; i++) {
        if (i <= value) {
            stars += `<span style="color: gold; font-size: 18px;">&#9733;</span>`;
        } else {
            stars += `<span style="color: #ccc; font-size: 18px;">&#9733;</span>`;
        }
    }
    return stars;
}

document.addEventListener("click", function(e) {
    if (e.target.classList.contains("view-more-btn")) {
        const userId = e.target.getAttribute("data-user-id");
        const service = window.allServices.find(s => s.user_id == userId);

        if (service) {
            // ✅ User status check (same logic as original)
           // ✅ User status check
const userStatus = sessionStorage.getItem("status");
const disabled = (userStatus !== "VERIFIED") ? "disabled" : "";
const tooltip = (userStatus !== "VERIFIED") ? "title='Please verify your account to trade'" : "";

if (service) {
  const userStatus = sessionStorage.getItem("status");
  let disabled = "";
  let tooltip = "";

  // 🔹 Case 1: current user not verified
  if (userStatus !== "VERIFIED") {
    disabled = "disabled";
    tooltip = "title='Please verify your account to trade'";
  }

  // 🔹 Case 2: viewed user is temporarily banned
  if (service.account_status === "temp_ban") {
    disabled = "disabled";
    tooltip = "title='This user is temporarily banned and cannot trade right now'";
  }

  const modalContent = `
    <div class="profile-banner">
      <img src="${service.service_banner_url}" class="banner-img">
    </div>

    <div class="profile-modal-body">
      <!-- Left -->
      <div class="profile-left">
        <img src="${service.profile_picture_url}" class="modal-profile-pic">
        <h2 class="modal-username">${service.user_name}</h2>
        ${service.vacation_mode == 1 
          ? `<p class="vacation-status">On Vacation</p>` 
          : ""}
        ${service.account_status === "temp_ban" 
          ? `<p class="ban-status">⚠ Temporarily Banned</p>` 
          : ""}
        <div class="about-box">
          <h3>About me:</h3>
          <p>${service.bio && service.bio.trim() !== "" ? service.bio : "No bio set yet."}</p>
        </div>
      </div>

      <!-- Center -->
      <div class="profile-center">
        <h3>Services Offered:</h3>
        <div class="service-tags">${service.user_services_can_offer
          .split(",")
          .map(s => `<span>${s.trim()}</span>`)
          .join(" ")}</div>

        <h3>Services Needed:</h3>
        <div class="service-tags">${service.user_looking_for_services
          .split(",")
          .map(s => `<span>${s.trim()}</span>`)
          .join(" ")}</div>
      </div>

      <!-- Right -->
      <div class="profile-right">
        <p><strong>Ratings:</strong> ${renderStars(service.ratings)}</p>
        <p><strong>Distance:</strong> ${service.distance_text || "N/A"}</p>
        <h3>Item can give</h3>
        <div class="item-box">${service.item_you_can_give || "N/A"}</div>
      </div>
    </div>

    <!-- Footer -->
    <div class="modal-action">
      <button class="trade-btn" id="trade-btn-${service.user_id}" 
              data-user-id="${service.user_id}"
              ${disabled} ${tooltip}>
        Send Trade Request
      </button>
    </div>
  `;

  document.getElementById("viewMoreDetails").innerHTML = modalContent;

  // ✅ Open modal
  document.getElementById("viewMoreModal").classList.remove("hidden");

  // ✅ Check trade request status
  const btn = document.getElementById(`trade-btn-${service.user_id}`);
  if (btn) {
    checkTradeRequestStatus(service.user_id, btn);
  }
}

const modalContent = `
  <div class="profile-banner">
    <img src="${service.service_banner_url}" class="banner-img">
  </div>

  <div class="profile-modal-body">
    <!-- Left -->
    <div class="profile-left">
      <img src="${service.profile_picture_url}" class="modal-profile-pic">
      <h2 class="modal-username">${service.user_name}</h2>
      ${service.vacation_mode == 1 
        ? `<p class="vacation-status">On Vacation</p>` 
        : ""}
      <div class="about-box">
        <h3>About me:</h3>
        <p>${service.bio && service.bio.trim() !== "" ? service.bio : "No bio set yet."}</p>
      </div>
    </div>

    <!-- Center -->
    <div class="profile-center">
      <h3>Services Offered:</h3>
      <div class="service-tags">${service.user_services_can_offer
        .split(",")
        .map(s => `<span>${s.trim()}</span>`)
        .join(" ")}</div>

      <h3>Services Needed:</h3>
      <div class="service-tags">${service.user_looking_for_services
        .split(",")
        .map(s => `<span>${s.trim()}</span>`)
        .join(" ")}</div>
    </div>

    <!-- Right -->
    <div class="profile-right">
      <p><strong>Ratings:</strong> ${renderStars(service.ratings)}</p>
      <p><strong>Distance:</strong> ${service.distance_text || "N/A"}</p>
      <h3>Item can give</h3>
      <div class="item-box">${service.item_you_can_give || "N/A"}</div>
    </div>
  </div>

  <!-- Footer -->
  <div class="trade-btn-wrapper" data-user-id="${service.user_id}">
  <button class="trade-btn" id="trade-btn-${service.user_id}" 
          data-user-id="${service.user_id}" 
          ${disabled} ${tooltip}>
    Send Trade Request
  </button>
</div>

`;

            document.getElementById("viewMoreDetails").innerHTML = modalContent;

            // ✅ Open modal
            document.getElementById("viewMoreModal").classList.remove("hidden");

            // ✅ Check status ng trade request (gamit existing mo)
            const btn = document.getElementById(`trade-btn-${service.user_id}`);
            if (btn) {
                checkTradeRequestStatus(service.user_id, btn);
            }
        }
    }

    if (e.target.classList.contains("close")) {
        document.getElementById("viewMoreModal").classList.add("hidden");
    }
});

                  