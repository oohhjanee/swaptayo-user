document.addEventListener('DOMContentLoaded', function() {
    const profileDropdownContainer = document.querySelector('.profile-dropdown-container');
    const userIcon = document.querySelector('.user-icon'); // Dapat ito
    const dropdownMenu = document.getElementById('profile-dropdown-menu'); 

    if (userIcon && dropdownMenu && profileDropdownContainer) {
        userIcon.addEventListener('click', function(event) {
            event.stopPropagation();
            dropdownMenu.classList.toggle('hidden');
        });

        document.addEventListener('click', function(event) {
            if (!profileDropdownContainer.contains(event.target)) {
                dropdownMenu.classList.add('hidden');
            }
        });
    } else {
        console.error("❌ Missing element(s). Check HTML structure!");
    }
});
