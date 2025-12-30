// js/lookingfor.js
document.addEventListener('DOMContentLoaded', function() {
    console.log("lookingfor.js loaded ✅");

    const serviceButtonsContainer = document.getElementById('serviceButtons');
    const skipBtn = document.getElementById('skipBtn');
    const nextBtn = document.getElementById('nextBtn');
    const selectAllCheckbox = document.getElementById('selectAll');
    const clearAllBtn = document.getElementById('clearAll');

    let selectedServices = new Set();

    const userId = localStorage.getItem('currentUserId');

    if (!userId) {
        alert('You must be logged in to select services.');
        window.location.href = '../HTML/login.html';
        return;
    }

    function updateNextButtonState() {
        if (nextBtn) {
            if (selectedServices.size > 0) {
                nextBtn.disabled = false;
                nextBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            } else {
                nextBtn.disabled = true;
                nextBtn.classList.add('opacity-50', 'cursor-not-allowed');
            }
        }
    }
        function selectAllServices() {
        const buttons = serviceButtonsContainer.querySelectorAll('.service-button');
        buttons.forEach((btn) => {
            const svc = btn.dataset.service;
            selectedServices.add(svc);
            btn.classList.add('selected');
        });
        updateNextButtonState();
    }

    function clearAllServices() {
        const buttons = serviceButtonsContainer.querySelectorAll('.service-button');
        selectedServices.clear();
        buttons.forEach((btn) => btn.classList.remove('selected'));
        updateNextButtonState();
    }

    serviceButtonsContainer.addEventListener('click', function(event) {
    const button = event.target.closest('.service-button');
    if (button) {
        const serviceName = button.dataset.service;
        if (selectedServices.has(serviceName)) {
            selectedServices.delete(serviceName);
            button.classList.remove('selected');
        } else {
            selectedServices.add(serviceName);
            button.classList.add('selected');
        }
        updateNextButtonState();
    }
});

// ✅ DITO dapat ang selectAll/clearAll listeners (HINDI sa loob ng nasa taas)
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
        if (selectAllCheckbox) {
            selectAllCheckbox.checked = false;
        }
    });
}


    if (nextBtn) {
    nextBtn.addEventListener('click', function() {
        // Grab the actual selected buttons
        const selectedButtons = document.querySelectorAll('.service-button.selected');

        // Map to array of objects with service_name and category_id
        const servicesData = Array.from(selectedButtons).map(button => ({
    service_name: button.innerText.trim(),
    category_id: parseInt(button.dataset.categoryId)
}));


        const postData = {
            user_id: userId,
            services: servicesData
        };

        console.log("📤 Sending data to save_looking_for.php:", postData);

        fetch('/PHP/save_looking_for.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(postData),
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert('Looking-for services saved successfully!');
                window.location.href = '../HTML/serviceoffer.html';
            } else {
                alert('Error saving services: ' + data.message);
            }
        })
        .catch(error => {
            console.error('Fetch Error:', error);
            alert('An error occurred while saving services.');
        });
    });
}


    if (skipBtn) {
        skipBtn.addEventListener('click', function() {
            window.location.href = "../HTML/serviceoffer.html";
        });
    }

    updateNextButtonState();
});
