// js/profile.js

document.addEventListener('DOMContentLoaded', function() {
    
    // --- Message box UI element (instead of alert) ---
    function showMessage(message, isError = false) {
        let msgBox = document.getElementById('temp-message-box');
        if (!msgBox) {
            msgBox = document.createElement('div');
            msgBox.id = 'temp-message-box';
            msgBox.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 30px;
                border-radius: 10px;
                color: white;
                font-weight: bold;
                z-index: 1000;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                transition: opacity 0.5s ease-in-out;
            `;
            document.body.appendChild(msgBox);
        }
        
        msgBox.textContent = message;
        msgBox.style.backgroundColor = isError ? '#ef4444' : '#22c55e';
        msgBox.style.opacity = '1';
        
        setTimeout(() => {
            msgBox.style.opacity = '0';
        }, 3000);
    }
    
    // --- Profile Dropdown functionality ---
    
    const profileIcon = document.querySelector('.user-icon'); // fixed
    const dropdownMenu = document.querySelector('.dropdown-menu');
    const profileDropdownContainer = document.querySelector('.profile-dropdown-container');

   if (profileIcon && dropdownMenu && profileDropdownContainer) {
    profileIcon.addEventListener('click', function(event) {
        event.stopPropagation();
        dropdownMenu.classList.toggle('hidden');
    });

    document.addEventListener('click', function(event) {
        if (!profileDropdownContainer.contains(event.target)) {
            dropdownMenu.classList.add('hidden');
        }
    });
}


    // --- Logout functionality ---
    // --- Logout with Rating functionality ---
const logoutButton = document.querySelector('.dropdown-item[href="#"]'); // yung Logout menu
const ratingModal = document.getElementById('ratingModal');
const closeModal = ratingModal.querySelector('.close');
const stars = ratingModal.querySelectorAll('.star');
const submitRatingBtn = document.getElementById('submitRating');
let selectedRating = 0;

if (logoutButton) {
    logoutButton.addEventListener('click', function (event) {
        event.preventDefault();
        ratingModal.classList.remove('hidden'); // show modal
    });
}

// Star selection
stars.forEach(star => {
    star.addEventListener("click", function () {
        selectedRating = parseInt(this.getAttribute("data-value"));

        // Reset lahat ng stars (tanggalin ang "selected")
        stars.forEach(s => s.classList.remove("selected"));

        // Lagyan ng "selected" yung mga stars na <= sa napili
        stars.forEach(s => {
            if (parseInt(s.getAttribute("data-value")) <= selectedRating) {
                s.classList.add("selected");
            }
        });
    });
});

// Close modal
closeModal.addEventListener('click', function () {
    ratingModal.classList.add('hidden');
});

// Submit rating + logout
submitRatingBtn.addEventListener("click", async function () {
    if (selectedRating === 0) {
        showMessage("Please select a rating before submitting.", true);
        return;
    }

    try {
        // 1. Save rating
        const res = await fetch("/PHP/save_rating.php", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: "rating=" + selectedRating
        });
        const data = await res.json();

        if (data.success) {
            showMessage("Rating submitted. Logging out...");

            // 2. Do logout
            const logoutRes = await fetch("/PHP/logout.php", { method: "POST" });

            const logoutData = await logoutRes.json();

            if (logoutData.success) {
                setTimeout(() => {
                    window.location.href = "../HTML/login.html"; // redirect to login page
                }, 1000);
            } else {
                showMessage("Logout failed: " + logoutData.message, true);
            }
        } else {
            showMessage("Failed to save rating: " + data.message, true);
        }
    } catch (err) {
        console.error(err);
        showMessage("Error occurred during logout process.", true);
    }
});



    // --- Function to render service tags in a given container ---
    function renderServiceTags(containerElement, servicesArray, emptyMessage) {
        containerElement.innerHTML = '';
        if (servicesArray && servicesArray.length > 0) {
            servicesArray.forEach(service => {
                const span = document.createElement('span');
                span.textContent = service;
                span.className = 'service-tag'; // Use your existing CSS class
                containerElement.appendChild(span);
            });
        } else {
            const p = document.createElement('p');
            p.textContent = emptyMessage;
            p.className = 'placeholder-text'; // A placeholder class you can style
            containerElement.appendChild(p);
        }
    }

    // --- Main function to fetch and display ALL user profile data ---
     async function fetchAndDisplayProfile() {
        try {
            const response = await fetch('/PHP/get_user_profile.php', { credentials: 'include' });


            if (!response.ok) {
                if (response.status === 401) {
                    window.location.href = '../HTML/login.html';
                    return;
                }
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const user = await response.json();
            console.log("Profile data:", user);

            if (user.error) {
                if (user.error === 'No user is logged in.') {
                    window.location.href = '../HTML/login.html';
                    return;
                }
                showMessage('Could not load profile data.', true);
                return;
            }


// Update profile picture
const profilePictureElement = document.getElementById('profile-picture');
if (profilePictureElement) {
    profilePictureElement.src = user.profile_picture_url || '../IMAGE/default-profile.png';
    
    // Apply responsive styling
    profilePictureElement.style.width = '100%';
    profilePictureElement.style.height = 'auto';
    profilePictureElement.style.objectFit = 'cover';
    profilePictureElement.style.borderRadius = '50%';
}


// Update profile name, location, services, etc.


// Update other fields...

            const fullName = `${user.first_name} ${user.last_name}`;
            const initial = user.first_name ? user.first_name.charAt(0).toUpperCase() : 'U'; 

            // Update profile name
            const userNameElement = document.getElementById('user-name-display');
            if (userNameElement) {
                userNameElement.innerHTML = `${fullName} `;
            }


            // Update user location
            const userPhoneElement = document.getElementById('user-phone-display');
            if (userPhoneElement) {
                userPhoneElement.textContent = `${user.barangay}, ${user.city}, ${user.province}`;
            }

            // Update header profile initial
            const profileInitial = document.getElementById('profile-initial');
            if (profileInitial) {
                profileInitial.textContent = initial;
            }

            // Render services
            const servicesLookingForDisplay = document.getElementById('servicesLookingForDisplay');
            const servicesCanOfferDisplay = document.getElementById('servicesCanOfferDisplay');
            
            if (servicesLookingForDisplay) {
    renderServiceTags(servicesLookingForDisplay, user.lookingFor, "No services selected yet.");
}

if (servicesCanOfferDisplay) {
    renderServiceTags(servicesCanOfferDisplay, user.canOffer, "No services offered yet.");
}


            // Ipinapakita nito ang text mula sa "Item you can give" field
      const itemYouCanGiveDisplay = document.getElementById('item-you-can-give-display');
        if (itemYouCanGiveDisplay && user.item_you_can_give) {
            itemYouCanGiveDisplay.textContent = user.item_you_can_give || "No items added yet.";
        }

      const vacationModeDisplay = document.getElementById('vacation-mode-display');
            if (vacationModeDisplay) {
                if (user.vacation_mode == 1) {
                    vacationModeDisplay.textContent = "ON";
                    vacationModeDisplay.style.color = "red"; // optional styling
                } else {
                    vacationModeDisplay.textContent = "OFF";
                    vacationModeDisplay.style.color = "green"; // optional styling
                }
            }

            // --- Update bio ---
const bioDisplay = document.getElementById('bio-display');
if (bioDisplay) {
    bioDisplay.textContent = user.bio && user.bio.trim() !== "" 
        ? user.bio 
        : "No bio set yet.";
}

            
        } catch (error) {
            console.error('Error fetching user profile:', error);
            showMessage('A network error occurred. Please check your connection.', true);
        }
    }
    
    // --- Run the main function on page load ---
    fetchAndDisplayProfile();

     const profileForm = document.getElementById('profile-form'); // siguraduhin may id sa HTML form
    if (profileForm) {
        profileForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const formData = new FormData(profileForm);

            fetch('update_profile.php', { method: 'POST', body: formData })

              .then(res => res.json())
              .then(data => {
                  if (data.success) {
                      if (data.profile_picture_url) {
                          document.getElementById('profile-picture').src = data.profile_picture_url;
                      }
                      showMessage(data.message);
                  } else {
                      showMessage(data.message, true);
                  }
              })
              .catch(err => {
                  console.error(err);
                  showMessage('An error occurred. Please try again.', true);
              });
        });
    }

    const notifBadge = document.getElementById("notifBadgeProfile");
async function updateNotifBadge() {
    try {
        const res = await fetch("/PHP/get_notifications.php", { credentials: "include" });
        const data = await res.json();
        if (data?.success && Number(data.unread_count) > 0) {
            notifBadge.textContent = data.unread_count;
            notifBadge.classList.remove("hidden");
        } else {
            notifBadge.classList.add("hidden");
        }
    } catch (err) {
        console.error("❌ Error fetching notifications:", err);
    }
}
updateNotifBadge();
setInterval(updateNotifBadge, 30000); // refresh every 30s

// ✉️ Messages badge
const msgBadge = document.getElementById("messageBadgeSettings");
function updateMessageBadge() {
    try {
        const saved = localStorage.getItem("unreadCounts");
        let unreadCounts = saved ? JSON.parse(saved) : {};
        const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

        if (totalUnread > 0) {
            msgBadge.textContent = totalUnread;
            msgBadge.classList.remove("hidden");
        } else {
            msgBadge.classList.add("hidden");
        }
    } catch (err) {
        console.error("❌ Error fetching messages:", err);
    }
}
updateMessageBadge();
setInterval(updateMessageBadge, 10000); // refresh every 10s


}); // <- dito nagtatapos ang DOMContentLoaded
