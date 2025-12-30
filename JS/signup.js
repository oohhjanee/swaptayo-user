document.addEventListener('DOMContentLoaded', function () {
    // Get references to all necessary form elements and error displays
    const firstNameInput = document.getElementById('firstName');
    const lastNameInput = document.getElementById('lastName');
    const firstNameError = document.getElementById('firstNameError');
    const lastNameError = document.getElementById('lastNameError');
    const barangaySelect = document.getElementById('barangay');
    const zipCodeInput = document.getElementById('zipCode');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const passwordAlert = document.getElementById('passwordAlert');
    const confirmPasswordError = document.getElementById('confirmPasswordError');
    const signupForm = document.getElementById('signupForm');
    const agreePolicyCheckbox = document.getElementById('agreePolicy'); 
    const provinceSelect = document.getElementById('province');
    const citySelect = document.getElementById('city'); 
    const emailInput = document.getElementById('email');
    const emailError = document.getElementById('emailError');

    // --- Password Visibility Toggle Logic ---
    // Get references to the eye icon for the main password field
    // --- Password Visibility Toggle Logic ---
// Main Password
const togglePassword = document.getElementById('togglePassword');
if (togglePassword && passwordInput) {
    togglePassword.addEventListener('click', function () {
        const isPassword = passwordInput.getAttribute('type') === 'password';
        passwordInput.setAttribute('type', isPassword ? 'text' : 'password');

        // Set icon properly
        if (isPassword) {
            this.classList.remove('fa-eye-slash');
            this.classList.add('fa-eye');
        } else {
            this.classList.remove('fa-eye');
            this.classList.add('fa-eye-slash');
        }
    });
}

// Confirm Password
const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
if (toggleConfirmPassword && confirmPasswordInput) {
    toggleConfirmPassword.addEventListener('click', function () {
        const isPassword = confirmPasswordInput.getAttribute('type') === 'password';
        confirmPasswordInput.setAttribute('type', isPassword ? 'text' : 'password');

        // Set icon properly
        if (isPassword) {
            this.classList.remove('fa-eye-slash');
            this.classList.add('fa-eye');
        } else {
            this.classList.remove('fa-eye');
            this.classList.add('fa-eye-slash');
        }
    });
}

    // --- End Password Visibility Toggle Logic ---

    // Location data for dropdowns
    const tanauanBarangays = [
        "Altura Bata", "Altura Matanda", "Altura South", "Ambulong", "Banadero", "Bagbag", "Bagumbayan", "Balele", "Banjo East", "Banjo West", "Bilog-bilog", "Boot", "Cale", "Darasa",
        "Gonzales", "Hidalgo", "Janopol", "Janopol Oriental", "Laurel", "Luyos", "Mabini", "Malaking Pulo", "Maria Paz", "Maugat", "Montaña", "Natatas", "Pagaspas", "Pantay", "Poblacion 1", "Poblacion 2", "Poblacion 3",
        "Poblacion 4", "Poblacion 5", "Poblacion 6", "Poblacion 7", "Sala", "Sambat", "San Jose", "Santol", "Santor", "Sulpok", "Sulpang", "Talaga", "Tinurik", "Trapiche", "Ulango", "Wawa"
    ];
    const tanauanZipCode = "4232";
    const availableProvinces = ["Batangas"]; // Only Batangas is an option
    const availableCities = ["Tanauan City"]; // Only Tanauan City is an option

    // --- Utility function for custom messages ---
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

    // --- Initialize Location Fields ---
    function initializeLocationFields() {
        if (barangaySelect) {
            tanauanBarangays.sort().forEach(barangay => {
                const option = document.createElement('option');
                option.value = barangay;
                option.textContent = barangay;
                barangaySelect.appendChild(option);
            });
        }
        if (zipCodeInput) {
            zipCodeInput.value = tanauanZipCode;
            zipCodeInput.readOnly = true; 
            zipCodeInput.style.backgroundColor = '#f3f4f6';
        }
        if (provinceSelect) {
            availableProvinces.forEach(province => {
                const option = document.createElement('option');
                option.value = province;
                option.textContent = province;
                provinceSelect.appendChild(option);
            });
            provinceSelect.value = ""; 
        }
        if (citySelect) {
            availableCities.forEach(city => {
                const option = document.createElement('option');
                option.value = city;
                option.textContent = city;
                citySelect.appendChild(option);
            });
            citySelect.value = "";
        }
    }

    // --- Input Validation for Names (First Name, Last Name) ---
    function preventInvalidNameInput(event) {
        const keyPressed = event.key;
        
        if (event.key === "Backspace" || event.key === "Delete" || event.key === "Tab" || event.key === "Enter" ||
            event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown" ||
            event.metaKey || event.ctrlKey || event.altKey) { // Allow cmd/ctrl/alt key combinations (e.g., Ctrl+V for paste)
            return;
        }
        const allowedCharsRegex = /^[A-Za-z.\s-]+$/; 

        if (!allowedCharsRegex.test(keyPressed)) {
            event.preventDefault(); // Prevent invalid characters from being typed
        }
    }

    // Validation function for name fields (for general validation, including pasted content)
    function validateName(input, errorElement) {
        const value = input.value;
        const validNameRegex = /^[A-Za-z\s.\-]+$/; // Allows letters, spaces, dot (.), and hyphen (-)

        if (value.trim() === '') {
            errorElement.textContent = '* This field is required.';
            return false;
        } else if (!validNameRegex.test(value)) {
            errorElement.textContent = 'Only letters, spaces, dot (.), and hyphen (-) are allowed.';
            return false;
        } else {
            errorElement.textContent = '';
            return true;
        }
    }

    // --- Password Validation Function ---
    function validatePassword() {
        const password = passwordInput.value;
        let isValid = true;

        const lengthCheck = document.getElementById('lengthCheck');
        const upperCheck = document.getElementById('upperCheck');
        const lowerCheck = document.getElementById('lowerCheck');
        const numberCheck = document.getElementById('numberCheck');
        const specialCheck = document.getElementById('specialCheck');

        // Ensure these elements exist before trying to modify their classes
        if (!lengthCheck || !upperCheck || !lowerCheck || !numberCheck || !specialCheck) {
            console.warn("Password validation checklist elements not found. Skipping password validation styling.");
            return true; // Return true if elements are missing to avoid breaking the form
        }

        // Length check (at least 12 characters)
        if (password.length >= 12) {
            lengthCheck.classList.remove('invalid');
            lengthCheck.classList.add('valid');
        } else {
            lengthCheck.classList.remove('valid');
            lengthCheck.classList.add('invalid');
            isValid = false;
        }

        // Uppercase letter check
        if (/[A-Z]/.test(password)) {
            upperCheck.classList.remove('invalid');
            upperCheck.classList.add('valid');
        } else {
            upperCheck.classList.remove('valid');
            upperCheck.classList.add('invalid');
            isValid = false;
        }

        // Lowercase letter check
        if (/[a-z]/.test(password)) {
            lowerCheck.classList.remove('invalid');
            lowerCheck.classList.add('valid');
        } else {
            lowerCheck.classList.remove('valid');
            lowerCheck.classList.add('invalid');
            isValid = false;
        }

        // Number check
        if (/[0-9]/.test(password)) {
            numberCheck.classList.remove('invalid');
            numberCheck.classList.add('valid');
        } else {
            numberCheck.classList.remove('valid');
            numberCheck.classList.add('invalid');
            isValid = false;
        }

        // Special character check (simplified common special characters as per your HTML list)
        // This includes !@#$%^&*()_+-=[]{};':"\\|,.<>/?~`
        if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~`]/.test(password)) {
            specialCheck.classList.remove('invalid');
            specialCheck.classList.add('valid');
        } else {
            specialCheck.classList.remove('valid');
            specialCheck.classList.add('invalid');
            isValid = false;
        }

        // Show/hide password alert based on input
        if (passwordAlert) { // Check if passwordAlert element exists
            if (password.length > 0) {
                passwordAlert.style.display = 'block';
            } else {
                passwordAlert.style.display = 'none';
            }
        }

        return isValid;
    }

    // --- Validate Confirm Password ---
    function validateConfirmPassword() {
        if (confirmPasswordInput && passwordInput && confirmPasswordError) { // Check if elements exist
            if (confirmPasswordInput.value === passwordInput.value && confirmPasswordInput.value !== '') {
                confirmPasswordError.textContent = '';
                return true;
            } else {
                confirmPasswordError.textContent = 'Passwords do not match.';
                return false;
            }
        }
        return true; // Return true if elements are missing to avoid breaking the form
    }

    // --- Validate Email Address ---
    function validateEmail() {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailInput && emailError) {
            if (emailInput.value.trim() === '') {
                emailError.textContent = '* This field is required.';
                return false;
            } else if (!emailRegex.test(emailInput.value)) {
                emailError.textContent = 'Please enter a valid email address.';
                return false;
            } else {
                emailError.textContent = '';
                return true;
            }
        }
        return true; // Return true if elements are missing
    }

    // --- Event Listeners for Input Fields ---
    if (firstNameInput && lastNameInput) {
        // Real-time input prevention for names
        firstNameInput.addEventListener('keydown', preventInvalidNameInput);
        lastNameInput.addEventListener('keydown', preventInvalidNameInput);

        // General validation (for pasted content or final check)
        firstNameInput.addEventListener('input', () => validateName(firstNameInput, firstNameError));
        lastNameInput.addEventListener('input', () => validateName(lastNameInput, lastNameError));
    }
    
    // Add event listener for the new email input
    if (emailInput) {
        emailInput.addEventListener('input', validateEmail);
        emailInput.addEventListener('blur', validateEmail);
    }

    if (passwordInput && confirmPasswordInput && passwordAlert) {
        passwordInput.addEventListener('input', validatePassword);
        confirmPasswordInput.addEventListener('input', validateConfirmPassword);
        passwordInput.addEventListener('blur', validatePassword);
        confirmPasswordInput.addEventListener('blur', validateConfirmPassword);

        passwordInput.addEventListener('focus', function() {
            passwordAlert.style.display = 'block';
            validatePassword();
        });

        passwordInput.addEventListener('blur', function() {
            if (passwordInput.value.length === 0) {
                passwordAlert.style.display = 'none';
            }
            validatePassword();
        });
    }

   // --- Form Submission Handler ---
if (signupForm) {
    signupForm.addEventListener('submit', function(event) {
        event.preventDefault(); // Prevent default form submission

        let formIsValid = true;
        // Validate Name fields
        if (firstNameInput && firstNameError) {
            formIsValid = validateName(firstNameInput, firstNameError) && formIsValid;
        }
        if (lastNameInput && lastNameError) {
            formIsValid = validateName(lastNameInput, lastNameError) && formIsValid;
        }
        // Validate Email field
        if (emailInput) {
            formIsValid = validateEmail() && formIsValid;
        }
        // Validate Password fields
        if (passwordInput && passwordAlert) { 
            formIsValid = validatePassword() && formIsValid;
        }
        if (confirmPasswordInput && confirmPasswordError) { 
            formIsValid = validateConfirmPassword() && formIsValid;
        }

        // Validate Province selection
        const provinceError = document.getElementById('provinceError');
        if (provinceSelect && provinceSelect.value === '') { 
            if (provinceError) {
                provinceError.textContent = 'Please select a province.'; 
            }
            formIsValid = false; 
        } else if (provinceError) {
            provinceError.textContent = '';
        }

        // Validate City selection
        const cityError = document.getElementById('cityError');
        if (citySelect && citySelect.value === '') { 
            if (cityError) {
                cityError.textContent = 'Please select a city.'; 
            }
            formIsValid = false; 
        } else if (cityError) {
            cityError.textContent = '';
        }

        // Validate Barangay selection (if not default)
        if (barangaySelect && barangaySelect.value === '') {
            const barangayError = document.getElementById('barangayError');
            if (barangayError) {
                barangayError.textContent = 'Please select a barangay.';
            }
            formIsValid = false;
        } else {
            const barangayError = document.getElementById('barangayError');
            if (barangayError) {
                barangayError.textContent = '';
            }
        }

        // Validate Agree to Policy checkbox
        if (agreePolicyCheckbox && !agreePolicyCheckbox.checked) {
            showCustomMessage('You must agree to the policy and terms.', 'info');
            formIsValid = false;
        }

        if (formIsValid) {
            // ALL VALIDATIONS PASSED! Now, send the data to the backend.
            
            // Collect form data
            const formData = new FormData();
            formData.append('firstName', firstNameInput.value);
            formData.append('lastName', lastNameInput.value);
            formData.append('email', emailInput.value);
            formData.append('province', provinceSelect.value);
            formData.append('city', citySelect.value);
            formData.append('barangay', barangaySelect.value);
            formData.append('password', passwordInput.value);

            // Use the Fetch API to send data to your PHP script
            fetch('https://swaptayo.com/PHP/signUp.php', {
                method: 'POST',
                body: formData // Send the form data
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                // Directly parse the JSON response from the server
                return response.json();
            })
            .then(data => {
                // Handle the response from the server
                if (data.success) {
                    showCustomMessage(data.message, 'success');
                    console.log("Backend response: " + data.message);
                    console.log("New User ID received from server:", data.userId);

                    // Redirect after a successful sign-up, passing the new user ID
                    setTimeout(() => {
                        window.location.href = `../HTML/lookingfor.html?new_signup=true&user_id=${data.userId}`;
                    }, 1500);

                } else {
                    showCustomMessage(data.message, 'error');
                    console.log("Backend response: " + data.message);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showCustomMessage('An error occurred. Please try again.', 'error');
            });
        } else {
            console.log('Form has validation errors. Not proceeding.');
            showCustomMessage('Please fix the errors in the form.', 'error');
        }
    });

        // --- Terms & Policy Modal ---
    if (agreePolicyCheckbox) {
        agreePolicyCheckbox.addEventListener('click', function (e) {
            if (!document.getElementById("termsModal")) {
                // Create modal container
                const modal = document.createElement("div");
                modal.id = "termsModal";
                modal.innerHTML = `
                    <div style="
                        position: fixed; 
                        top: 0; left: 0; 
                        width: 100%; height: 100%; 
                        background: rgba(0,0,0,0.5); 
                        display: flex; 
                        justify-content: center; 
                        align-items: center;
                        z-index: 9999;">
                        <div style="
                            background: #fff; 
                            padding: 20px; 
                            border-radius: 10px; 
                            max-width: 600px; 
                            width: 90%; 
                            box-shadow: 0 5px 15px rgba(0,0,0,0.3); 
                            text-align: left;">
                            <h2 style="margin-bottom: 10px;">Terms and Policy</h2>
                            <div style="max-height: 300px; overflow-y: auto; margin-bottom: 15px;">
<p>
Welcome to SwapTayo! By creating an account or using our platform, you agree to these Terms. Please read carefully before accepting.
</p>
<br><br>

<p>
1. Eligibility — You must be at least 18 years old to use SwapTayo, and accounts must contain accurate and truthful information.
</p>

<p>
2. User Responsibilities — Verified users may send trade requests while unverified users can browse only. You are responsible for the security of your account and any activity under it. You must not trade or attempt to trade illegal, harmful, or counterfeit items.
</p>

<p>
3. Trades & Transactions — SwapTayo only provides a platform for users to connect and arrange trades. We are not responsible for the quality, safety, or legality of items exchanged. Any disputes that may arise must be resolved between the users, although SwapTayo may intervene if rules are violated.
</p>

<p>
4. Prohibited Conduct — Harassment, scams, impersonation, fraudulent activity, or attempts to hack, exploit, or misuse the platform are strictly prohibited.
</p>

<p>
5. Account Suspension — SwapTayo reserves the right to suspend or permanently ban any accounts that violate these Terms.
</p>

<p>
6. Limitation of Liability — SwapTayo is not liable for any losses, damages, or disputes arising from trades or user behavior. The platform is used at your own risk.
</p>

<p>
7. Updates — We may update these Terms from time to time. Continued use of the platform means you accept the new Terms.
</p>
<br><br>
<p>
SwapTayo – Privacy Policy
</p>

<p>
SwapTayo values your privacy. This Privacy Policy explains how we collect, use, and protect your information when you use our platform.
</p>
<br><br>

<p>
1. Information We Collect — We collect basic account details such as your name, email, and verification information. We also collect activity data including login history, trade activity, and messages.
</p>

<p>
2. How We Use Information — We use your information to manage accounts, provide platform services, verify users, prevent fraud, and send important updates or notifications.
</p>

<p>
3. Data Sharing — We do not sell your personal data. However, we may share information if required by law or when necessary to protect users from fraud or abuse.
</p>

<p>
4. Cookies & Tracking — SwapTayo uses cookies to support login sessions, perform analytics, and improve user experience on the platform.
</p>

<p>
5. Your Rights — You may request access, correction, or deletion of your account and data at any time. Please note that deleted accounts may still retain minimal records for security and compliance purposes.
</p>

<p>
6. Data Security — We implement reasonable security measures to safeguard your data, but no online platform can be guaranteed 100% secure. You use the platform at your own risk.
</p>

<p>
7. Policy Updates — This Privacy Policy may be updated from time to time. Any updates will be posted on our website, and continued use of the platform means you accept the updated policy.
</p>


                            </div>
                            <div style="text-align: right;">
                                <button id="closeTerms" style="
                                    padding: 8px 16px; 
                                    border: none; 
                                    background: #f44336; 
                                    color: white; 
                                    border-radius: 5px; 
                                    margin-right: 8px;
                                    cursor: pointer;">
                                    Close
                                </button>
                                <button id="acceptTerms" style="
                                    padding: 8px 16px; 
                                    border: none; 
                                    background: #4CAF50; 
                                    color: white; 
                                    border-radius: 5px; 
                                    cursor: pointer;">
                                    Accept
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                document.body.appendChild(modal);

                // Button actions
                document.getElementById("closeTerms").addEventListener("click", function () {
                    document.getElementById("termsModal").remove();
                    agreePolicyCheckbox.checked = false; // uncheck pag nag close
                });

                document.getElementById("acceptTerms").addEventListener("click", function () {
                    document.getElementById("termsModal").remove();
                    agreePolicyCheckbox.checked = true; // naka-check kapag inaccept
                });
            }
        });
    }
    // --- End Terms & Policy Modal ---

}
    // Initialize location fields when the DOM is loaded
    initializeLocationFields();
});