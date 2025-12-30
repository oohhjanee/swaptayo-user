document.addEventListener("DOMContentLoaded", function () {
    console.log("edit-profile.js loaded ✅");

    // -----------------------------
    // Province, City, Barangay Data
    // -----------------------------
    const tanauanBarangays = [
        "Altura Bata", "Altura Matanda", "Altura South", "Ambulong", "Banadero", "Bagbag", "Bagumbayan", "Balele",
        "Banjo East", "Banjo West", "Bilog-bilog", "Boot", "Cale", "Darasa", "Gonzales", "Hidalgo", "Janopol",
        "Janopol Oriental", "Laurel", "Luyos", "Mabini", "Malaking Pulo", "Maria Paz", "Maugat", "Montaña",
        "Natatas", "Pagaspas", "Pantay", "Poblacion 1", "Poblacion 2", "Poblacion 3", "Poblacion 4", "Poblacion 5",
        "Poblacion 6", "Poblacion 7", "Sala", "Sambat", "San Jose", "Santol", "Santor", "Sulpok", "Sulpang",
        "Talaga", "Tinurik", "Trapiche", "Ulango", "Wawa"
    ];

    const availableProvinces = ["Batangas"]; 
    const availableCities = ["Tanauan City"]; 

    const provinceSelect = document.getElementById("province");
    const citySelect = document.getElementById("city");
    const barangaySelect = document.getElementById("barangay");

    // Populate province
    availableProvinces.forEach(province => {
        let option = document.createElement("option");
        option.value = province;
        option.textContent = province;
        provinceSelect.appendChild(option);
    });

    // Populate city (fixed to Tanauan)
    availableCities.forEach(city => {
        let option = document.createElement("option");
        option.value = city;
        option.textContent = city;
        citySelect.appendChild(option);
    });

    // Populate barangay
    tanauanBarangays.forEach(barangay => {
        let option = document.createElement("option");
        option.value = barangay;
        option.textContent = barangay;
        barangaySelect.appendChild(option);
    });

    // -----------------------------
    // Load User Profile (with address)
    // -----------------------------
    async function loadUserProfile() {
        try {
            const response = await fetch("https://swaptayo.com/backend/get_profile.php");

            const data = await response.json();

            if (response.ok) {
                document.getElementById("first_name").value = data.first_name || "";
                document.getElementById("last_name").value = data.last_name || "";
                document.getElementById("province").value = data.province || "";
                document.getElementById("city").value = data.city || "";
                document.getElementById("barangay").value = data.barangay || "";
                document.getElementById("item_you_can_give").value = data.item_you_can_give || "";
            } else {
                console.error("Error:", data.error || "Unknown error");
            }
        } catch (error) {
            console.error("Fetch error:", error);
        }
    }

    loadUserProfile();

    // -----------------------------
    // Save Profile
    // -----------------------------
    const editProfileForm = document.getElementById("editProfileForm");
    if (editProfileForm) {
        editProfileForm.addEventListener("submit", async function (e) {
            e.preventDefault();

            const formData = new FormData(editProfileForm);

            try {
                const response = await fetch("https://swaptayo/swapTayo/backend/update_profile.php", {
                    method: "POST",
                    body: formData,
                });

                const data = await response.json();

                if (response.ok) {
                    alert("Profile updated successfully!");
                } else {
                    alert("Error updating profile: " + (data.error || "Unknown error"));
                }
            } catch (error) {
                console.error("Fetch error:", error);
                alert("An error occurred while updating the profile.");
            }
        });
    }
});
