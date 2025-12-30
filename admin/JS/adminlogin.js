document.addEventListener('DOMContentLoaded', () => {
const passwordInput = document.getElementById('password');
const togglePassword = document.getElementById('togglePassword');

if (togglePassword) {
    togglePassword.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);

        const icon = togglePassword.querySelector("i");

        // ✅ Ayusin icon depende sa state
        if (type === "password") {
            // Password hidden → eye-slash
            icon.classList.remove("fa-eye");
            icon.classList.add("fa-eye-slash");
        } else {
            // Password visible → eye
            icon.classList.remove("fa-eye-slash");
            icon.classList.add("fa-eye");
        }
    });
}


    const loginButton = document.querySelector('button[type="submit"]');
    
    if (loginButton) {
        loginButton.addEventListener('click', (event) => {
            event.preventDefault();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();

            if (email === '' || password === '') {
                alert('⚠️ Please enter both email and password.');
                return;
            }

            // Send data to PHP backend
            fetch('../PHP/adminlogin.php', {  
                method: 'POST',
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: `email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
            })
            .then(response => response.text())
            .then(data => {
                data = data.trim(); // 🟢 ayusin dito

                if (data === "success") {
                    alert("✅ Login successful! Welcome, Admin.");
                    window.location.href = "./admindash.html";
                } else if (data === "invalid") {
                    alert("❌ Wrong password, please try again.");
                } else if (data === "notfound") {
                    alert("⚠️ Admin account not found.");
                } else {
                    alert("⚠️ Unexpected error: " + data);
                }
            })
            .catch(err => {
                console.error("Login error:", err);
                alert("⚠️ Unable to connect to server.");
            });
        });
        
    }
});
