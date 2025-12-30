document.addEventListener("DOMContentLoaded", function () {
    fetch("https://swaptayo.com/PHP/get_user_profile.php", { credentials: "include" })

        .then(response => response.json())
        .then(data => {
            console.log("Profile data:", data);
            console.log("📍 coords (top fetch):", data.latitude, data.longitude);

            // Fill "Services you can offer"
          

            // Fill "Services you're looking for"
            const lookingForContainer = document.getElementById("services-looking-for-container");
            
    // --- Services and Confirmation Message ---
   const saveServicesButton = document.getElementById("save-services-button");
   console.log("Button found?", saveServicesButton);
    const confirmationMessage = document.getElementById("confirmation-message");

    function showConfirmationMessage() {
        confirmationMessage.classList.remove("hidden");
        confirmationMessage.classList.add("visible");
        setTimeout(() => {
            confirmationMessage.classList.remove("visible");
            confirmationMessage.classList.add("hidden");
        }, 3000);
    }

   // if (saveServicesButton) {
       // saveServicesButton.addEventListener("click", showConfirmationMessage);
    //}

    // --- Sidebar Navigation and Section Switching ---
    const sidebarItems = document.querySelectorAll('.sidebar-item');
    const settingsSections = document.querySelectorAll('.settings-section');

    function showSection(sectionId) {
        settingsSections.forEach(section => section.classList.add('hidden'));
        const activeSection = document.getElementById(sectionId);
        if (activeSection) activeSection.classList.remove('hidden');

        sidebarItems.forEach(item => item.classList.remove('active'));
        const activeSidebarItem = document.querySelector(`.sidebar-item[data-section="${sectionId.replace('-section', '')}"]`);
        if (activeSidebarItem) activeSidebarItem.classList.add('active');
    }

    showSection('edit-profile-section');

    sidebarItems.forEach(item => {
    item.addEventListener('click', (event) => {
        event.preventDefault();
        const sectionId = event.currentTarget.dataset.section + '-section';
        showSection(sectionId);

        if (sectionId === 'edit-profile-section') {
        loadUserProfile();
}

    });
});

    // --- Profile & Banner Upload ---
    const profilePicUpload = document.getElementById('profile-pic-upload');
    const profilePicPreview = document.getElementById('profile-pic-preview');
    const bannerUpload = document.getElementById('banner-upload');
    const bannerPreview = document.getElementById('banner-preview');

    async function uploadAndPreviewImage(fileInput, previewElement, endpoint, formDataKey) {
        const file = fileInput.files[0];
        if (!file) return;

        // Preview instantly
        const reader = new FileReader();
        reader.onload = e => previewElement.src = e.target.result;
        reader.readAsDataURL(file);

        // Upload to server
        const formData = new FormData();
        formData.append(formDataKey, file);

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                body: formData,
            });
            const data = await response.json();
            if (data.success) {
                previewElement.src = data.url;
                showCustomMessage('Picture uploaded!', 'success');
            } else {
                showCustomMessage(data.message || 'Upload failed.', 'error');
            }
        } catch (error) {
            console.error('Upload error:', error);
            showCustomMessage('An error occurred during upload.', 'error');
        }
    }

    if (profilePicUpload && profilePicPreview) {
        profilePicUpload.addEventListener('change', () => {
            uploadAndPreviewImage(profilePicUpload, profilePicPreview, 'https://swaptayo.com/PHP/upload_profile.php', 'image');
        });
    }

    if (bannerUpload && bannerPreview) {
        bannerUpload.addEventListener('change', () => {
            uploadAndPreviewImage(bannerUpload, bannerPreview, 'https://swaptayo.com/PHP/upload_banner.php', 'image');
        });
    }

    // --- Vacation Mode ---
    const vacationModeToggle = document.getElementById('vacation-mode-toggle');

    if (vacationModeToggle) {
        vacationModeToggle.addEventListener('change', async function () {
            const is_on = this.checked;
            const data = { is_on: is_on ? 1 : 0 };
            
            try {
                const response = await fetch("https://swaptayo.com/PHP/update_vacation_mode.php", {

                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });

                const result = await response.json();
                if (result.success) {
                    showCustomMessage('Vacation mode updated!', 'success');
                } else {
                    showCustomMessage(result.message || 'Failed to update vacation mode.', 'error');
                }
            } catch (error) {
                console.error('Error updating vacation mode:', error);
                showCustomMessage('An error occurred while updating vacation mode.', 'error');
            }
        });
    }

// --- Prefill Edit Profile Form ---
async function loadUserProfile() {
  try {
    const response = await fetch("https://swaptayo.com/PHP/get_user_profile.php", {
      method: "GET",
      credentials: "include", // ✅ important para sa session cookie
    });

    if (!response.ok) {
      throw new Error("Failed to load profile data");
    }

    const user = await response.json();
    console.log("Loaded user data:", user);
    console.log("📍 coords (loadUserProfile):", user.latitude, user.longitude);

    // --- Fill profile fields automatically ---
    document.getElementById("first-name-input").value = user.first_name || "";
    document.getElementById("last-name-input").value = user.last_name || "";
    document.getElementById("province").value = user.province || "";
    document.getElementById("city").value = user.city || "";
    document.getElementById("barangay").value = user.barangay || "";

      const bioInput = document.getElementById("bio");
    if (bioInput) {
      bioInput.value = user.bio || "";
    }

        // 🔒 Disable first/last name if locked
    const firstNameInput = document.getElementById("first-name-input");
    const lastNameInput = document.getElementById("last-name-input");

    if (user.first_name_locked === 1 || user.first_name_locked === "1") {
      firstNameInput.disabled = true;
      firstNameInput.classList.add("bg-gray-200", "cursor-not-allowed"); // optional styling
    }

    if (user.last_name_locked === 1 || user.last_name_locked === "1") {
      lastNameInput.disabled = true;
      lastNameInput.classList.add("bg-gray-200", "cursor-not-allowed"); // optional styling
    }

     if (user.last_name_locked === 1 || user.last_name_locked === "1") {
      lastNameInput.disabled = true;
      lastNameInput.classList.add("bg-gray-200", "cursor-not-allowed");

      let note = document.createElement("small");
      note.textContent = "Locked after verification";
      note.classList.add("text-gray-500", "italic", "block", "mt-1");
      lastNameInput.insertAdjacentElement("afterend", note);
    }

    

    // Optional: Profile images
    const profilePic = document.getElementById("profilePicturePreview");
    const banner = document.getElementById("serviceBannerPreview");

     if (profilePicUpload && profilePicPreview) {
        profilePicUpload.addEventListener('change', () => {
            uploadAndPreviewImage(profilePicUpload, profilePicPreview, '/PHP/upload_profile.php', 'image');
        });
    }

    if (bannerUpload && bannerPreview) {
        bannerUpload.addEventListener('change', () => {
            uploadAndPreviewImage(bannerUpload, bannerPreview, '/PHP/upload_banner.php', 'image');
        });
    }

    // Optional: Services offered / looking for
    if (user.canOffer && Array.isArray(user.canOffer)) {
      const canOfferContainer = document.getElementById("servicesYouCanOffer");
      canOfferContainer.innerHTML = user.canOffer.map(s => `<li>${s}</li>`).join("");
    }

    if (user.lookingFor && Array.isArray(user.lookingFor)) {
      const lookingForContainer = document.getElementById("servicesLookingFor");
      lookingForContainer.innerHTML = user.lookingFor.map(s => `<li>${s}</li>`).join("");
    }

  } catch (error) {
    console.error("Error loading profile data:", error);
  }
}


//START OF VERIFY---
// ==========================================
// GATE 1 — ID Upload + Extraction Only
// ==========================================
// ==========================================
// 🔹 ELEMENT REFERENCES
// ==========================================


const uploadIdBtn = document.getElementById('upload-id-btn');
const idFileInput = document.getElementById('id_image');
const idTypeSelect = document.getElementById("id_type");
const gate2Section = document.getElementById("gate2-section");
const gate1StatusMsg = document.getElementById("gate1-status-message");

const selfieFileInput = document.getElementById('selfie_image');
const videoRecordBtn = document.getElementById('start-video');
const submitSelfieBtn = document.getElementById('submit-selfie-btn');
const videoPreview = document.getElementById('preview');

let mediaRecorder = null;
let videoBlob = null;
let stream = null;

// ==========================================
// 🔹 FUNCTION TO AUTOFILL GATE 2
// ==========================================
function autofillGate2() {
    const gate2Data = sessionStorage.getItem("extractedData");
    const idType = sessionStorage.getItem("idType");
    if (!gate2Data || !idType) return;

    const data = JSON.parse(gate2Data);
    const philhealthFields = document.getElementById("philhealth-fields");
    const dlFields = document.getElementById("dl-fields");

    philhealthFields.classList.add("hidden");
    dlFields.classList.add("hidden");

    if (idType === "PhilHealth" && data.philhealth_number) {
        document.getElementById("ocr-philhealth-number").value = data.philhealth_number || "";
        document.getElementById("ocr-ph-last-name").value = data.ph_lastname || "";
        document.getElementById("ocr-ph-first-name").value = data.ph_firstname || "";
        document.getElementById("ocr-ph-middle-name").value = data.ph_middlename || "";
        document.getElementById("ocr-ph-birthdate").value = data.ph_birthdate || "";
        document.getElementById("ocr-ph-address").value = data.ph_address || "";
        philhealthFields.classList.remove("hidden");
    }

    if (idType === "Driver's License" && data.dl_license_no) {
        document.getElementById("ocr-dl-last-name").value = data.dl_lastname || "";
        document.getElementById("ocr-dl-first-name").value = data.dl_firstname || "";
        document.getElementById("ocr-dl-middle-name").value = data.dl_middlename || "";
        document.getElementById("ocr-dl-nationality").value = data.dl_nationality || "";
        document.getElementById("ocr-dl-sex").value = data.dl_sex || "";
        document.getElementById("ocr-dl-birthdate").value = data.dl_birthdate || "";
        document.getElementById("ocr-dl-weight").value = data.dl_weight_kg || "";
        document.getElementById("ocr-dl-height").value = data.dl_height_m || "";
        document.getElementById("ocr-dl-address").value = data.dl_address || "";
        document.getElementById("ocr-dl-license-no").value = data.dl_license_no || "";
        dlFields.classList.remove("hidden");
    }
}

// ==========================================
// 🔹 GATE 1 — ID Upload + Extraction
// ==========================================
uploadIdBtn.addEventListener('click', async (event) => {
    event.preventDefault();

    const selectedIdType = idTypeSelect.value;
    const file = idFileInput.files[0];
    const userId = localStorage.getItem("currentUserId");
    console.log("Session userId:", sessionStorage.getItem("userId"));
    console.log("Local userId:", localStorage.getItem("currentUserId"));
    console.log("🔍 Current user ID:", userId); 


    gate1StatusMsg.textContent = "";
    gate1StatusMsg.classList.remove('text-red-600', 'text-green-600', 'hidden');

    if (!selectedIdType) {
        gate1StatusMsg.textContent = "Please select an ID type first.";
        gate1StatusMsg.classList.add('text-red-600');
        return;
    }
    if (!file) {
        gate1StatusMsg.textContent = "Please select your ID image.";
        gate1StatusMsg.classList.add('text-red-600');
        return;
    }

    gate1StatusMsg.textContent = "Uploading and extracting... please wait.";

    const formData = new FormData();
    formData.append("selected_id_type", selectedIdType);
    formData.append("user_id", userId);
    formData.append("id_image", file);

    try {
        const res = await fetch("https://swaptayo.com/ocr_service/verify_id_gate1", {
            method: "POST",
            body: formData
        });

        const data = await res.json();
        console.log("SessionStorage ID Type:", selectedIdType);
        console.log("Extracted Fields:", data.extracted_fields);
        console.log("Gate 1 Response:", data);

        if (data.success) {
  gate1StatusMsg.textContent = "✅ Extraction successful! Proceed to Gate 2.";
  gate1StatusMsg.classList.add("text-green-600");

  sessionStorage.setItem("idType", selectedIdType);
  sessionStorage.setItem("extractedData", JSON.stringify(data.extracted_fields || {}));
  sessionStorage.setItem("userId", userId);

  gate2Section.classList.remove("hidden");
  autofillGate2();

        } else {
            gate1StatusMsg.textContent = data.message || "Extraction failed.";
            gate1StatusMsg.classList.add("text-red-600");
        }
    } catch (err) {
        console.error("Gate 1 Error:", err);
        gate1StatusMsg.textContent = "Server error while verifying ID.";
        gate1StatusMsg.classList.add("text-red-600");
    }
});


const submitVerificationBtn = document.getElementById("submit-verification-btn");

submitVerificationBtn.addEventListener("click", async function (e) {
    e.preventDefault();

    const userId = sessionStorage.getItem("userId");
    const idType = sessionStorage.getItem("idType");
    const statusMsg = document.getElementById("verify-status-message");
    statusMsg.classList.remove("hidden");
    statusMsg.textContent = "⏳ Saving verification data...";

    const extractedData = {};

    if (idType === "PhilHealth") {
        extractedData.philhealth_number = document.getElementById("ocr-philhealth-number").value;
        extractedData.ph_lastname = document.getElementById("ocr-ph-last-name").value;
        extractedData.ph_firstname = document.getElementById("ocr-ph-first-name").value;
        extractedData.ph_middlename = document.getElementById("ocr-ph-middle-name").value;
        extractedData.ph_birthdate = document.getElementById("ocr-ph-birthdate").value;
        extractedData.ph_address = document.getElementById("ocr-ph-address").value;
    } else {
        extractedData.dl_lastname = document.getElementById("ocr-dl-last-name").value;
        extractedData.dl_firstname = document.getElementById("ocr-dl-first-name").value;
        extractedData.dl_middlename = document.getElementById("ocr-dl-middle-name").value;
        extractedData.dl_nationality = document.getElementById("ocr-dl-nationality").value;
        extractedData.dl_sex = document.getElementById("ocr-dl-sex").value;
        extractedData.dl_birthdate = document.getElementById("ocr-dl-birthdate").value;
        extractedData.dl_weight_kg = document.getElementById("ocr-dl-weight").value;
        extractedData.dl_height_m = document.getElementById("ocr-dl-height").value;
        extractedData.dl_address = document.getElementById("ocr-dl-address").value;
        extractedData.dl_license_no = document.getElementById("ocr-dl-license-no").value;
    }

        console.log("🟡 Submitting verification data:", {
        userId,
        idType,
        extractedData
        });

    try {
        const res = await fetch("https://swaptayo.com/ocr_service/save_extracted_fields", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_id: userId,
                id_type: idType,
                extracted_fields: extractedData
            })
        });

        const data = await res.json();

        if (data.success) {
    statusMsg.textContent = "✅ Verification saved successfully!";
    statusMsg.classList.remove("text-red-600");
    statusMsg.classList.add("text-green-600");
    document.getElementById("gate2-form").reset();

    // Disable all buttons after successful verification
    disableVerificationControls();

} else {
    if (data.message && data.message.includes("already verified")) {
        disableVerificationControls();
    }
    statusMsg.textContent = "❌ " + (data.message || "Failed to verify.");
    statusMsg.classList.remove("text-green-600");
    statusMsg.classList.add("text-red-600");
}
    } catch (err) {
        console.error(err);
        statusMsg.textContent = "❌ Server error during verification.";
        statusMsg.classList.remove("text-green-600");
        statusMsg.classList.add("text-red-600");
    }
});

async function submitVerification() {
  const user_id = sessionStorage.getItem('userId');
  const id_type = sessionStorage.getItem("idType");

  const payload = new FormData();
  payload.append("final_submit", "1");
  payload.append("user_id", user_id);
  payload.append("id_type", id_type);

  payload.append("id_number", document.getElementById("ocr-dl-license-no")?.value || document.getElementById("ocr-philhealth-number")?.value || "");
  payload.append("first_name", document.getElementById("ocr-dl-first-name")?.value || document.getElementById("ocr-ph-first-name")?.value || "");
  payload.append("last_name", document.getElementById("ocr-dl-last-name")?.value || document.getElementById("ocr-ph-last-name")?.value || "");
  payload.append("birth_date", document.getElementById("ocr-dl-birthdate")?.value || document.getElementById("ocr-ph-birthdate")?.value || "");
  payload.append("address", document.getElementById("ocr-dl-address")?.value || document.getElementById("ocr-ph-address")?.value || "");
  payload.append("gender", document.getElementById("ocr-dl-sex")?.value || "");

  console.log("🧾 Sending verification payload (PHP):", Object.fromEntries(payload));

const res = await fetch("https://swaptayo.com/PHP/upload-id-selfie.php", {
    method: "POST",
    body: payload
});


  const result = await res.json();
  alert(result.message);
}

// ==========================================
// 🔹 DISABLE ALL VERIFICATION CONTROLS
// ==========================================
function disableVerificationControls() {
    // Gate 1 controls
    uploadIdBtn.disabled = true;
    idFileInput.disabled = true;
    idTypeSelect.disabled = true;
    if (gate1StatusMsg) {
        gate1StatusMsg.textContent = "✅ You are already verified.";
        gate1StatusMsg.classList.add("text-green-600");
    }

    // Gate 2 controls
    const submitVerificationBtn = document.getElementById("submit-verification-btn");
    if (submitVerificationBtn) {
        submitVerificationBtn.disabled = true;
    }
    const verifyMsg = document.getElementById("verify-status-message");
    if (verifyMsg) {
        verifyMsg.textContent = "✅ You are already verified.";
        verifyMsg.classList.add("text-green-600");
    }
}

window.addEventListener("DOMContentLoaded", async () => {
    const userId = localStorage.getItem("currentUserId");
    if (!userId) return;

      if (data.verified) {
            // 🔒 Disable all relevant controls
            uploadInput.disabled = true;
            idTypeSelect.disabled = true;
            submitBtn.disabled = true;

            // 🟢 Optional: show notice
            const notice = document.createElement("p");
            notice.textContent = "✅ You are already verified. You cannot upload another ID.";
            notice.style.color = "green";
            document.querySelector("#verify_section").prepend(notice);
        }
        
    try {
        const res = await fetch(`https://swaptayo.com/ocr_service/check_verification_status?user_id=${userId}`);
        const data = await res.json();

    } catch (err) {
        console.error("Status check failed:", err);
    }
});
//VERIFY END---

    // --- Load User Data (including profile pics, services, and vacation mode) ---
    async function loadProfilePictures() {
        try {
            const response = await fetch('https://swaptayo.com/PHP/get_user_profile.php', { credentials: "include" });

            const data = await response.json();

            if (data.profile_picture_url && profilePicPreview) {
                profilePicPreview.src = data.profile_picture_url;
            }

            if (data.service_banner_url && bannerPreview) {
                bannerPreview.src = data.service_banner_url;
            }
            
            // Set the state of the vacation mode switch
            if (vacationModeToggle) {
                vacationModeToggle.checked = data.vacation_mode == 1;
            }

             // Fill in the form fields with fetched data
            const firstNameInput = document.getElementById('first-name-input');
            const lastNameInput = document.getElementById('last-name-input');
            const contactInput = document.getElementById('contact-input');
            const itemYouCanGiveTextarea = document.getElementById('item_you_can_give');

            if (firstNameInput) firstNameInput.value = data.first_name || '';
            if (lastNameInput) lastNameInput.value = data.last_name || '';
            if (contactInput) contactInput.value = data.contact_number || '';
            if (itemYouCanGiveTextarea) itemYouCanGiveTextarea.value = data.item_you_can_give || '';
            
            // Load services
            servicesLookingFor = data.lookingFor || [];
            servicesCanOffer = data.canOffer || [];
            localStorage.setItem('servicesUserIsLookingFor', JSON.stringify(servicesLookingFor));
            localStorage.setItem('servicesUserCanOffer', JSON.stringify(servicesCanOffer));
            renderServiceTags('services-looking-for-container', servicesLookingFor, 'looking-for');
            renderServiceTags('services-can-offer-container', servicesCanOffer, 'can-offer');
           

if (itemYouCanGiveInput) {
    itemYouCanGiveInput.value = data.item_you_can_give || '';
}
            
        } catch (error) {
            console.error('Error loading profile data:', error);
        }
    }
    
   // --- Password Validation & Change ---
    const newPasswordInput = document.getElementById('new-password-input');
    const passwordRequirementsDiv = document.querySelector('.password-requirements');
    const reqLength = document.getElementById('req-length');
    const reqUppercase = document.getElementById('req-uppercase');
    const reqLowercase = document.getElementById('req-lowercase');
    const reqNumber = document.getElementById('req-number');
    const reqSpecial = document.getElementById('req-special');
    
   document.querySelectorAll('.password-input-container').forEach(container => {
    const input = container.querySelector('input');
    const icon = container.querySelector('.toggle-password');
    
    if (input && icon) {
        icon.addEventListener('click', () => {
            // Palitan ang type ng input field
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            
            // Palitan ang class ng icon para tumugma sa bagong type
            if (type === 'text') {
                // Kung nakikita ang password, gawing nakabukas ang mata
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            } else {
                // Kung nakatago ang password, gawing nakapikit ang mata
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            }
        });
    }
});


    // Change Password Section Elements
    const oldPasswordInput = document.getElementById('old-password-input');
    const confirmPasswordInput = document.getElementById('confirm-password-input');
    const savePasswordButton = document.getElementById('save-password-button');

    function validatePassword(password) {
        if (!passwordRequirementsDiv || !newPasswordInput) return;
        reqLength.classList.toggle('valid', password.length >= 12);
        reqLength.classList.toggle('invalid', password.length < 12);
        reqUppercase.classList.toggle('valid', /[A-Z]/.test(password));
        reqUppercase.classList.toggle('invalid', !/[A-Z]/.test(password));
        reqLowercase.classList.toggle('valid', /[a-z]/.test(password));
        reqLowercase.classList.toggle('invalid', !/[a-z]/.test(password));
        reqNumber.classList.toggle('valid', /[0-9]/.test(password));
        reqNumber.classList.toggle('invalid', !/[0-9]/.test(password));
        reqSpecial.classList.toggle('valid', /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password));
        reqSpecial.classList.toggle('invalid', !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password));
    }

    if (newPasswordInput && passwordRequirementsDiv) {
        newPasswordInput.addEventListener('input', () => {
            validatePassword(newPasswordInput.value);
        });
        if (newPasswordInput.value.length) validatePassword(newPasswordInput.value);
    }

    if (savePasswordButton && newPasswordInput && confirmPasswordInput && oldPasswordInput) {
        savePasswordButton.addEventListener('click', async (event) => {
            event.preventDefault();
            
            const oldPassword = oldPasswordInput.value;
            const newPassword = newPasswordInput.value;
            const confirmPassword = confirmPasswordInput.value;

            if (newPassword !== confirmPassword) {
                showCustomMessage('New passwords do not match.', 'error');
                return;
            }

            // Check if the new password meets validation rules
            const isValid = newPassword.length >= 12 && /[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword) && /[0-9]/.test(newPassword) && /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(newPassword);
            if (!isValid) {
                showCustomMessage('New password does not meet all requirements.', 'error');
                return;
            }

            const data = {
                current_password: oldPassword,
                new_password: newPassword
            };
            
            try {
                const response = await fetch("https://swaptayo.com/PHP/update_password.php", {

                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data),
                });

                const result = await response.json();
                if (result.success) {
                    showCustomMessage('Password changed successfully!', 'success');
                    // Clear the password fields
                    oldPasswordInput.value = '';
                    newPasswordInput.value = '';
                    confirmPasswordInput.value = '';
                } else {
                    showCustomMessage(result.message || 'Failed to change password.', 'error');
                }
            } catch (error) {
                console.error('Error changing password:', error);
                showCustomMessage('An error occurred while changing password.', 'error');
            }
        });
    }


    // --- Service Selection Modal Logic ---
    // Function para itago ang save button
function hideSaveButton() {
    const saveButton = document.getElementById('save-services-button');
    if (saveButton) {
        saveButton.style.display = 'none'; // I-hide ang button
    }
}

// Function para ibalik ang save button
function showSaveButton() {
    const saveButton = document.getElementById('save-services-button');
    if (saveButton) {
        saveButton.style.display = 'block'; // Ibalik ang button
    }
}

// Buksan ang modal
function openServiceModal(event) {
    // ... (existing code mo para sa modal)
    hideSaveButton(); // Tawagin ang function na mag-i-hide ng button
    serviceSelectionModal.classList.add('visible');
    serviceSelectionModal.classList.remove('hidden');
}

// Isara ang modal
function closeServiceModal() {
    serviceSelectionModal.classList.add('hidden');
    serviceSelectionModal.classList.remove('visible');
}

    const serviceSelectionModal = document.getElementById('service-selection-modal');
    const closeModalButtons = document.querySelectorAll('.close-modal');
    const addServiceButtons = document.querySelectorAll('.add-service-button');
    const modalSaveButton = serviceSelectionModal.querySelector('.modal-save-button');
    const serviceOptionsGrid = serviceSelectionModal.querySelector('.service-options-grid');

    let currentServiceType = null; // To store whether we're adding 'looking-for' or 'can-offer' services
    let selectedServicesInModal = []; // Temporary array for services selected in the modal

    // Simulate available services (replace with actual data from backend if applicable)
    const allAvailableServices = [
        "Document Proofreading", "Poem Writing", "Story Writing","Content Writing", "Blog Writing", 
        "Essay Writing",  "Speech Writing", "Spoken Poetry", "Script Writing", "Song Lyric Writing", 
        "Graphic Design", "UI/UX Design", "Video Editing", "Device Troubleshooting", "Photo Editing", "Poster Design",
        "Flyers Design", "Banners Design", "Logo Design", "Infographic Design", "Resume Builder",
        "Photography Session", "Art Commission", "Handricraft", "Tailoring", "Event Hosting",
        "Shoe Repair", "Bag Repair", "Watch Battery Replacement", "Umbrella Repair", "Clothing Alterations", "Furniture Fixing",
        "Bicycle Repair", "Walking a Pet", "Laundry", "Car Washing", "Screen Replacement", "Battery Replacement", "Fix Smart Tv",
        "Fix Tv Remote", "Fix Washing Machine", "Fix Refrigerator", "Fix Smart Device", "Fix Overheating Console", "Fix Smart Device",
        "Door Lock Repair", "Patch Torn Clothes", "Electric Fan Repair", "Restore Leather Belt", 
    ];

    // Initialize stored services (load from localStorage using the consistent keys)
    let servicesLookingFor = JSON.parse(localStorage.getItem('servicesUserIsLookingFor')) || [];
    let servicesCanOffer = JSON.parse(localStorage.getItem('servicesUserCanOffer')) || [];
    localStorage.removeItem('servicesUserIsLookingFor');
    localStorage.removeItem('servicesUserCanOffer');

    function renderServiceTags(containerId, servicesArray, type) {
        const container = document.getElementById(containerId);
        if (!container) return;

        // Find and store the add button reference
        const addButton = container.querySelector('.add-service-button');
        
        // Clear all elements except the add button
        Array.from(container.children).forEach(child => {
            if (child !== addButton) {
                container.removeChild(child);
            }
        });
        // Add existing services as tags before the add button
        servicesArray.forEach(service => {
            const tag = document.createElement('span');
            tag.className = 'service-tag';
            tag.innerHTML = `${service} <button type="button" class="remove-tag" data-service="${service}">&times;</button>`;
            container.insertBefore(tag, addButton); // Insert before the add button
        });

        // Add event listeners to new remove buttons
        container.querySelectorAll('.remove-tag').forEach(button => {
            button.addEventListener('click', (event) => {
                const serviceToRemove = event.target.dataset.service;
                if (type === 'looking-for') {
                    servicesLookingFor = servicesLookingFor.filter(s => s !== serviceToRemove);
                    localStorage.setItem('servicesUserIsLookingFor', JSON.stringify(servicesLookingFor)); // Use consistent key
                } else if (type === 'can-offer') {
                    servicesCanOffer = servicesCanOffer.filter(s => s !== serviceToRemove);
                    localStorage.setItem('servicesUserCanOffer', JSON.stringify(servicesCanOffer)); // Use consistent key
                }
                // Re-render only the affected container to reflect changes
                renderServiceTags(containerId, (type === 'looking-for' ? servicesLookingFor : servicesCanOffer), type);
                 // If modal is open, ensure its options are re-populated to reflect removed tag
                if (!serviceSelectionModal.classList.contains('hidden')) {
                    populateServiceOptions();
                }
            });
        });
    }

    // Initial render of existing tags on page load
    renderServiceTags('services-looking-for-container', servicesLookingFor, 'looking-for');
    renderServiceTags('services-can-offer-container', servicesCanOffer, 'can-offer');


    function openServiceModal(event) {
        currentServiceType = event.currentTarget.dataset.type; // 'looking-for' or 'can-offer'
        // Initialize selectedServicesInModal with current active services for the chosen type
        selectedServicesInModal = (currentServiceType === 'looking-for' ? [...servicesLookingFor] : [...servicesCanOffer]);

        populateServiceOptions();
        serviceSelectionModal.classList.add('visible');
        serviceSelectionModal.classList.remove('hidden');
        hideSaveButton();
    }

function closeServiceModal() {
        serviceSelectionModal.classList.add('hidden');
        serviceSelectionModal.classList.remove('visible');
        // No need to clear serviceOptionsGrid.innerHTML here, as it's cleared on openServiceModal
    }

    function populateServiceOptions() {
        serviceOptionsGrid.innerHTML = ''; // Clear previous options

        allAvailableServices.forEach(service => {
            const serviceOption = document.createElement('div');
            serviceOption.classList.add('service-option');
            serviceOption.textContent = service;

            // Mark as selected if it's already in the current list
            if (selectedServicesInModal.includes(service)) {
                serviceOption.classList.add('selected');
            }

            serviceOption.addEventListener('click', () => {
                serviceOption.classList.toggle('selected');
                if (serviceOption.classList.contains('selected')) {
                    if (!selectedServicesInModal.includes(service)) {
                        selectedServicesInModal.push(service);
                    }
                    } else {
                    selectedServicesInModal = selectedServicesInModal.filter(s => s !== service);
                }
            });
            serviceOptionsGrid.appendChild(serviceOption);
        });
    }

    addServiceButtons.forEach(button => {
        button.addEventListener('click', openServiceModal);
    });

    closeModalButtons.forEach(button => {
        button.addEventListener('click', closeServiceModal);
    });

modalSaveButton.addEventListener('click', () => {
    if (currentServiceType === 'looking-for') {
        servicesLookingFor = [...selectedServicesInModal];
        localStorage.setItem('servicesUserIsLookingFor', JSON.stringify(servicesLookingFor));
        renderServiceTags('services-looking-for-container', servicesLookingFor, 'looking-for');
    } else if (currentServiceType === 'can-offer') {
        servicesCanOffer = [...selectedServicesInModal];
        localStorage.setItem('servicesUserCanOffer', JSON.stringify(servicesCanOffer));
        renderServiceTags('services-can-offer-container', servicesCanOffer, 'can-offer');
    }
    closeServiceModal();
    // Idagdag ito para siguradong babalik ang button pagkatapos mag-save
    showSaveButton();
});

// --- Edit Profile Save (To Database) ---
const editProfileForm = document.getElementById('edit-profile-form');

if (editProfileForm) {
    editProfileForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        const formData = new FormData(editProfileForm);

        // First & Last Name
        const firstNameInput = document.getElementById('first-name-input');
        const lastNameInput = document.getElementById('last-name-input');
        if (firstNameInput) formData.set('first_name', firstNameInput.value || '');
        if (lastNameInput) formData.set('last_name', lastNameInput.value || '');
        // Bio
const bioInput = document.getElementById('bio');
if (bioInput) formData.set('bio', bioInput.value || '');


        // Item you can give
        const itemYouCanGiveInput = document.getElementById('item_you_can_give');
        if (itemYouCanGiveInput) formData.set('item_you_can_give', itemYouCanGiveInput.value || '');

        // Vacation Mode
        if (vacationModeToggle) {
            formData.set('vacation_mode', vacationModeToggle.checked ? 1 : 0);
        }

        // Services
        const servicesLookingFor = JSON.parse(localStorage.getItem('servicesUserIsLookingFor')) || [];
        servicesLookingFor.forEach(service => formData.append('lookingFor[]', service));

        const servicesCanOffer = JSON.parse(localStorage.getItem('servicesUserCanOffer')) || [];
        servicesCanOffer.forEach(service => formData.append('canOffer[]', service));

        try {
            const response = await fetch("https://swaptayo.com/PHP/update_profile.php", {

                method: 'POST',
                body: formData,
            });

            const result = await response.json();
            
            if (result.success) {
                showCustomMessage('Profile details saved successfully!', 'success');
            } else {
                showCustomMessage(result.message || 'Failed to save profile details.', 'error');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            showCustomMessage('An error occurred while saving profile.', 'error');
        }
    });
    

    if (saveServicesButton) {
    saveServicesButton.addEventListener("click", async () => {
        console.log("Button found?", saveServicesButton);
        const data = {
            lookingFor: servicesLookingFor,
            canOffer: servicesCanOffer
        };

        try {
            const response = await fetch("https://swaptayo.com/PHP/update_services.php", {

                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            if (result.success) {
                showConfirmationMessage();
            } else {
                showCustomMessage(result.message || 'Failed to update services.', 'error');
            }
        } catch (error) {
            console.error('Error saving services:', error);
            showCustomMessage('An error occurred while saving services.', 'error');
        }
    });
}
}

    // Important line kinukuha ang function
    loadProfilePictures();
    loadUserProfile();

});

function showCustomMessage(message, type) {
    const msgBox = document.createElement('div');
    msgBox.style.cssText = `
        position: fixed; top: 20px; right: 20px; padding: 15px 30px; border-radius: 10px;
        color: white; font-weight: bold; z-index: 1000; box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        transition: opacity 0.5s ease-in-out;
    `;
    msgBox.textContent = message;
    msgBox.style.backgroundColor = type === 'success' ? '#22c55e' : '#ef4444';
    document.body.appendChild(msgBox);
    setTimeout(() => msgBox.style.opacity = '0', 3000);
}

const notifBadge = document.getElementById("notifBadgeSettings");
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

})