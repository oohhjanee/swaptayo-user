document.addEventListener('DOMContentLoaded', function() {
    console.log("serviceoffer.js loaded ✅");

    const serviceButtonsContainer = document.getElementById('serviceOfferButtons');
    const skipBtn = document.getElementById('skipBtnOffer');
    const nextBtn = document.getElementById('nextBtnOffer');
    const selectAllCheckbox = document.getElementById('selectAll');
    const clearAllBtn = document.getElementById('clearAll');


    const userId = localStorage.getItem('currentUserId');
    if (!userId) {
        alert('You must be logged in to select services.');
        window.location.href = '../HTML/login.html';
        return;
    }

    function updateNextButtonState() {
        const selectedButtons = document.querySelectorAll('.service-button.selected');
        if (nextBtn) {
            nextBtn.disabled = selectedButtons.length === 0;
            nextBtn.classList.toggle('opacity-50', selectedButtons.length === 0);
            nextBtn.classList.toggle('cursor-not-allowed', selectedButtons.length === 0);
        }
    }
    function selectAllServices() {
    const buttons = serviceButtonsContainer.querySelectorAll('.service-button');
    buttons.forEach(btn => btn.classList.add('selected'));
    updateNextButtonState();
}

function clearAllServices() {
    const buttons = serviceButtonsContainer.querySelectorAll('.service-button');
    buttons.forEach(btn => btn.classList.remove('selected'));
    updateNextButtonState();
}


    serviceButtonsContainer.addEventListener('click', function(event) {
        const button = event.target.closest('.service-button');
        if (!button) return;

        button.classList.toggle('selected');
        updateNextButtonState();
    });
    if (selectAllCheckbox) {
    selectAllCheckbox.addEventListener('change', function () {
        if (this.checked) {
            selectAllServices();
        } else {
            clearAllServices();
        }
    });
}

if (clearAllBtn) {
    clearAllBtn.addEventListener('click', function () {
        clearAllServices();
        if (selectAllCheckbox) selectAllCheckbox.checked = false;
    });
}


    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            const selectedButtons = document.querySelectorAll('.service-button.selected');
            if (selectedButtons.length === 0) return;

            const servicesData = Array.from(selectedButtons).map(button => ({
                service_name: button.innerText.trim(),
                category_id: parseInt(button.dataset.categoryId)
            }));

            console.log("📤 Sending services:", servicesData);

            fetch('/PHP/save_can_offer.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: userId,
                    services: servicesData
                })
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    alert('Offered services saved successfully!');
                    window.location.href = '../HTML/homepage.html';
                } else {
                    alert('Error saving services: ' + data.message);
                }
            })
            .catch(err => {
                console.error('Fetch Error:', err);
                alert('Error saving services.');
            });
        });
    }

    if (skipBtn) skipBtn.addEventListener('click', () => window.location.href = "../HTML/homepage.html");

    updateNextButtonState();
});
