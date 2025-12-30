// ==========================
// Global Message Badge Logic
// ==========================
(() => {
  console.log("🟢 navbar_badge.js is running!");

  let CURRENT_USER_ID = null;
  let socket = null;
  let unreadCounts = {};

  function loadUnreadCounts() {
    try {
      const saved = localStorage.getItem("unreadCounts");
      unreadCounts = saved ? JSON.parse(saved) : {};
    } catch {
      unreadCounts = {};
    }
  }

  function saveUnreadCounts() {
    localStorage.setItem("unreadCounts", JSON.stringify(unreadCounts));
  }

  function updateMessageBadge() {
    const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);
    const badges = document.querySelectorAll(".messageBadge");

    badges.forEach(badge => {
      if (totalUnread > 0) {
        badge.textContent = totalUnread;
        badge.classList.remove("hidden");
      } else {
        badge.classList.add("hidden");
      }
    });
  }

  async function fetchCurrentUser() {
    try {
      const res = await fetch("https://swaptayo.com/PHP/get_user_profile.php", {
        credentials: "include",
      });
      const user = await res.json();
      CURRENT_USER_ID = Number(user?.userId ?? user?.id ?? 0);
    } catch {
      CURRENT_USER_ID = null;
    }
  }

  async function initGlobalChatBadge() {
    console.log("🚀 initGlobalChatBadge running...");
    loadUnreadCounts();
    updateMessageBadge();
    await fetchCurrentUser();

    // ⏳ Delay socket init a bit to ensure userID is ready
    setTimeout(() => {
      if (!CURRENT_USER_ID) {
        console.warn("⚠️ No user logged in, skipping socket init.");
        return;
      }

      socket = io("https://swaptayo.com:3000", {
        auth: { userId: CURRENT_USER_ID }
      });

      socket.on("connect", () => {
        console.log("✅ Connected to global badge socket");
        socket.emit("registerUser", CURRENT_USER_ID);
      });

      socket.on("chat", (msg) => {
        console.log("📩 Global chat received:", msg);

        if (msg.sender_id === CURRENT_USER_ID) return;

        const chatWith = msg.sender_id;
        unreadCounts[chatWith] = (unreadCounts[chatWith] || 0) + 1;
        saveUnreadCounts();
        updateMessageBadge();
        window.dispatchEvent(new Event("storage"));
      });
    }, 800); // 🔧 slight delay ensures session fully loads
  }

  // ✅ Refresh badge automatically if localStorage changes (triggered by message.js)
  window.addEventListener("storage", () => {
    console.log("🔁 Storage event detected — refreshing badge");
    loadUnreadCounts();
    updateMessageBadge();
  });

  document.addEventListener("DOMContentLoaded", initGlobalChatBadge);
})();
