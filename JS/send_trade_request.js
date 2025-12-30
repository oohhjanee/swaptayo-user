document.addEventListener("click", function(e) {
    if (e.target.classList.contains("trade-btn")) {
        const btn = e.target;

        if (btn.disabled) {
            showCustomMessage("You must verify your account to send trade requests.", "info");
            return;
        }

        const userId = btn.getAttribute("data-user-id");

        if (btn.dataset.mode === "cancel" && btn.dataset.notificationId) {
            cancelTradeRequest(btn.dataset.notificationId, btn);
        } else {
            sendTradeRequest(userId, btn);
        }
    }
});
