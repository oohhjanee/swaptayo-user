// =============== RESET PASSWORD PAGE CSS ===============
const resetPasswordCSS = `
body#resetPasswordPage {
    font-family: 'Inter', sans-serif;
    background-color: #f3f4f6;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    margin: 0;
}

.reset-password-card {
    background: #fff;
    padding: 30px 25px;
    border-radius: 10px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.1);
    width: 360px;
    max-width: 90%;
    text-align: center;
}

.reset-password-card h1 {
    font-size: 1.5rem;
    margin-bottom: 20px;
    color: #111827;
}

.reset-password-card input {
    width: 100%;
    padding: 10px 12px;
    margin-bottom: 15px;
    border-radius: 6px;
    border: 1px solid #d1d5db;
    font-size: 1rem;
    outline: none;
    transition: border-color 0.2s;
}

.reset-password-card input:focus {
    border-color: #059669;
}

.reset-password-card button {
    background: #059669;
    color: #fff;
    padding: 10px 15px;
    width: 100%;
    border: none;
    border-radius: 6px;
    font-size: 1rem;
    cursor: pointer;
    transition: background 0.2s;
}

.reset-password-card button:hover {
    background: #059669;
}

.password-error {
    color: #dc2626;
    font-size: 0.85rem;
    margin-bottom: 10px;
    text-align: left;
}
`;

// Inject CSS only if on reset password page
if (document.getElementById('resetPasswordPage')) {
    const styleEl = document.createElement('style');
    styleEl.innerText = resetPasswordCSS;
    document.head.appendChild(styleEl);
}



document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');

    // This is a utility function to show custom messages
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

    // Load saved email if Remember Me was checked
if (localStorage.getItem('rememberMe') === 'true') {
    document.getElementById('email').value = localStorage.getItem('rememberedEmail') || '';
    document.getElementById('rememberMe').checked = true;
}


    if (loginForm) {
        loginForm.addEventListener('submit', function(event) {
            event.preventDefault();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();

            if (email === '' || password === '') {
                showCustomMessage('Please enter both email and password.', 'info');
                return;
            }

            // Save email if Remember Me is checked
if (document.getElementById('rememberMe').checked) {
    localStorage.setItem('rememberMe', 'true');
    localStorage.setItem('rememberedEmail', email);
} else {
    localStorage.removeItem('rememberMe');
    localStorage.removeItem('rememberedEmail');
}


            // CRITICAL STEP: Create form data to send to the server
            const formData = new FormData();
            formData.append('email', email);
            formData.append('password', password);

            // CRITICAL STEP: Use fetch API to send data to your PHP script
            // CRITICAL STEP: Use fetch API to send data to your PHP script
fetch('/PHP/login.php', {
    method: 'POST',
    body: formData,
    credentials: 'include'
})
.then(async (response) => {
    let rawText = await response.text();
    console.log("🔍 Raw response:", rawText);

    let data = {};
    try {
        data = JSON.parse(rawText);
    } catch (err) {
        console.error("❌ JSON parse error:", err);
        showCustomMessage("Server returned invalid response.", "error");
        return;
    }

    if (!response.ok) {
        // 👇 dito papasok ang ban messages
        showCustomMessage(data.message || "Login failed.", "error");
        return;
    }

    if (data.success) {
        showCustomMessage(data.message || "Login successful!", "success");
        localStorage.setItem('currentUserId', data.userId);
        setTimeout(() => {
            window.location.href = '/HTML/homepage.html';
        }, 1200);
    } else {
        showCustomMessage(data.message || "Login failed.", "error");
    }
})
.catch(error => {
    console.error("Network error:", error);
    showCustomMessage("Network error. Please try again.", "error");
});
        });
    } else {
        console.error("Login form with ID 'loginForm' not found in the DOM.");
    }

const togglePassword = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');

togglePassword.addEventListener('click', function() {
    // I-toggle ang type attribute
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    
    // Baliktarin ang eye icon
    if (type === 'text') {
        this.classList.remove('fa-eye-slash');
        this.classList.add('fa-eye');
    } else {
        this.classList.remove('fa-eye');
        this.classList.add('fa-eye-slash');
    }
});

        // =============== FORGOT PASSWORD HANDLER ===============
   const forgotBtn = document.getElementById('forgotPasswordBtn'); // button/link mo dapat may ganyang ID
    if (forgotBtn) {
        forgotBtn.addEventListener('click', function () {
            showForgotPasswordPopup();
        });
    }

    function showForgotPasswordPopup() {
        // Create popup container
        let popup = document.createElement('div');
        popup.classList.add('forgot-popup');
        popup.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.5); display: flex;
            justify-content: center; align-items: center; z-index: 2000;
        `;

        popup.innerHTML = `
            <div style="background: #fff; padding: 20px; border-radius: 10px; width: 350px; text-align: center; font-family: 'Inter', sans-serif;">
                <h3 style="margin-bottom: 10px;">Forgot Password</h3>
                <p style="font-size: 0.9rem; margin-bottom: 15px;">
                    Enter the email address for your SwapTayo account below and we will email you the code to reset your password
                </p>
                <input type="email" id="forgotEmail" placeholder="Enter email address" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ddd; border-radius: 5px;">
                <button id="sendOtpBtn" style="background: #2563eb; color: #fff; padding: 8px 15px; border: none; border-radius: 5px; cursor: pointer;">Send OTP</button>

                <div id="otpSection" style="display:none; margin-top: 15px;">
                    <input type="text" id="otpCode" placeholder="Enter OTP code" style="width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ddd; border-radius: 5px;">
                    <button id="submitOtpBtn" style="background: #16a34a; color: #fff; padding: 8px 15px; border: none; border-radius: 5px; cursor: pointer;">Submit</button>
                </div>
                <button id="closePopupBtn" style="margin-top: 15px; background: #dc2626; color: #fff; padding: 5px 10px; border: none; border-radius: 5px; cursor: pointer;">Close</button>
            </div>
        `;

        document.body.appendChild(popup);

        // Event: Close popup
        popup.querySelector('#closePopupBtn').addEventListener('click', () => popup.remove());

        // Event: Send OTP
        popup.querySelector('#sendOtpBtn').addEventListener('click', () => {
            const email = document.getElementById('forgotEmail').value.trim();
            if (!email) {
                showCustomMessage("Please enter your email", "info");
                return;
            }

            let formData = new FormData();
            formData.append('email', email);

            fetch('/PHP/forgot_password.php', {
                method: 'POST',
                body: formData
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    showCustomMessage("OTP sent to your email!", "success");
                    document.getElementById('otpSection').style.display = 'block';
                } else {
                    showCustomMessage(data.message || "Failed to send OTP.", "error");
                }
            })
            .catch(err => {
                console.error(err);
                showCustomMessage("Error sending OTP", "error");
            });
        });

        

        // Event: Verify OTP
        popup.querySelector('#submitOtpBtn').addEventListener('click', () => {
            const otp = document.getElementById('otpCode').value.trim();
            if (!otp) {
                showCustomMessage("Enter the OTP", "info");
                return;
            }

            let formData = new FormData();
            formData.append('otp', otp);

            fetch('/PHP/verify_otp.php', {
                method: 'POST',
                body: formData
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    showCustomMessage("OTP verified!", "success");
                    window.location.href = "/PHP/reset_password.php"; // redirect sa reset password page
                } else {
                    showCustomMessage(data.message || "Invalid OTP.", "error");
                }
            })
            .catch(err => {
                console.error(err);
                showCustomMessage("Error verifying OTP", "error");
            });
        });
    }
   // Select all password containers.
    document.addEventListener("DOMContentLoaded", function () {
    // Select all password containers.
    document.querySelectorAll('.password-input-container').forEach(container => {
        const input = container.querySelector('input');
        const icon = container.querySelector('.toggle-password');
        
        // Ensure both input and icon exist before adding a listener.
        if (input && icon) {
            icon.addEventListener('click', () => {
                // Check the current type to decide the new type.
                const currentType = input.getAttribute('type');
                const newType = currentType === 'password' ? 'text' : 'password';
                
                // Set the new type for the input field.
                input.setAttribute('type', newType);
                
                // Change the icon based on the new type.
                if (newType === 'text') {
                    // If the new type is 'text' (password is visible), show the open eye.
                    icon.classList.remove('fa-eye-slash');
                    icon.classList.add('fa-eye');
                } else {
                    // If the new type is 'password' (password is hidden), show the closed eye.
                    icon.classList.remove('fa-eye');
                    icon.classList.add('fa-eye-slash');
                }
            });
        }
    });
});
});
