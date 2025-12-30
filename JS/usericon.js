function initUserIcon() {
    const userIcon = document.querySelector('.user-icon');

    if (!userIcon) return; // Kung wala sa page, exit

    // Palaging itong icon ang gagamitin
    userIcon.innerHTML = '<i class="fas fa-user"></i>';

    // Dropdown click event
    userIcon.onclick = function () {
        const dropdown = document.getElementById('profile-dropdown-menu');
        if (dropdown) dropdown.classList.toggle('hidden');
    };
}

// Auto-run kapag load ng page
document.addEventListener('DOMContentLoaded', initUserIcon);