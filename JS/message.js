let CURRENT_USER_ID = null;
let CURRENT_USER_NAME = null;
let ACTIVE_CHAT_USER_ID = null;
let ACTIVE_CHAT_USER_NAME = null;
let socket = null;
let unreadCounts = {};

// Load unread counts from localStorage
function loadUnreadCounts() {
  try {
    const saved = localStorage.getItem("unreadCounts");
    if (saved) unreadCounts = JSON.parse(saved);
    else unreadCounts = {};
  } catch (e) {
    unreadCounts = {};
  }
}

// Save unread counts to localStorage
function saveUnreadCounts() {
  localStorage.setItem("unreadCounts", JSON.stringify(unreadCounts));
}



/* ---------- UTILITIES ---------- */
function n(v) { return Number(v); }

function showCustomMessage(message, type) {
  const existing = document.querySelector('.custom-message-box');
  if (existing) existing.remove();

  const box = document.createElement('div');
  box.classList.add('custom-message-box');
  box.style.cssText = `
    position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
    padding: 20px; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.2);
    z-index: 1000; text-align: center; font-family: 'Inter', sans-serif;
    font-size: 1rem; max-width: 300px; width: 90%; cursor: pointer;
    opacity: 0; transition: opacity 0.3s ease-in-out;
  `;
  if (type === 'error') { box.style.background = '#fef2f2'; box.style.color = '#dc2626'; box.style.border = '1px solid #ef4444'; }
  else if (type === 'success') { box.style.background = '#d1fae5'; box.style.color = '#065f46'; box.style.border = '1px solid #34d399'; }
  else { box.style.background = '#e0f2fe'; box.style.color = '#1e40af'; box.style.border = '1px solid #93c5fd'; }

  box.innerHTML = `<p class="mb-2">${message}</p><small>Click to close</small>`;
  document.body.appendChild(box);

  setTimeout(() => { box.style.opacity = '1'; }, 10);
  box.onclick = () => box.remove();
  setTimeout(() => {
    if (box.parentNode) {
      box.style.opacity = '0';
      box.addEventListener('transitionend', () => box.remove(), { once: true });
    }
  }, 3000);
}

function smartScrollToBottom(force = false) {
  const wrap = document.getElementById("chat-messages");
  if (!wrap) return;
  const nearBottom = wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight < 100;
  if (nearBottom || force) {
    wrap.scrollTo({ top: wrap.scrollHeight, behavior: "smooth" });
  }
}
function updateMessageBadge() {
  const badge = document.getElementById("messageBadge");
  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  if (totalUnread > 0) {
    badge.textContent = totalUnread;
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
}


/* ---------- CURRENT USER ---------- */
async function fetchCurrentUser() {
  try {
    const res = await fetch("https://swaptayo.com/PHP/get_user_profile.php", {
      method: "GET",
      credentials: "include"
    });
    const user = await res.json();
    if (!user || (!user.userId && !user.id)) throw new Error("No user");   

    CURRENT_USER_ID = n(user.userId ?? user.id);
    CURRENT_USER_NAME = `${user.first_name} ${user.last_name}`.trim() || "Me";

    console.log("👤 Logged in as:", CURRENT_USER_ID);
  } catch (err) {
    console.error("Authentication error:", err);
    showCustomMessage("Please log in first.", "error");
  }
}

/* ---------- RECIPIENT PROFILE ---------- */
async function fetchRecipientProfile(recipientId) {
  try {
    const res = await fetch(`https://swaptayo.com/PHP/get_user_by_id.php?id=${recipientId}`);
    if (!res.ok) throw new Error("Profile fetch failed");

    const user = await res.json();
    ACTIVE_CHAT_USER_ID = n(user.id ?? recipientId);
    ACTIVE_CHAT_USER_NAME = `${user.first_name} ${user.last_name}`.trim();

    const nameEl = document.getElementById("chat-recipient-name");
    if (nameEl) nameEl.textContent = ACTIVE_CHAT_USER_NAME;
  } catch (err) {
    console.error("Error fetching recipient:", err);
    ACTIVE_CHAT_USER_ID = n(recipientId);
    ACTIVE_CHAT_USER_NAME = `User #${recipientId}`;
  }
}

/* ---------- LOAD MESSAGES ---------- */
async function loadMessages() {
  if (!ACTIVE_CHAT_USER_ID || !CURRENT_USER_ID) return;
  try {
    const res = await fetch(`https://swaptayo.com:3000/chat/${CURRENT_USER_ID}/${ACTIVE_CHAT_USER_ID}`);
    const messages = await res.json();

    const container = document.getElementById("chat-messages");
    if (!container) return;
    container.innerHTML = "";

    messages.forEach(appendChatMessage);
    smartScrollToBottom(true);
  } catch (err) {
    console.error("Failed to load messages:", err);
  }
}

/* ========== LOAD INBOX (Mongo + PHP for names) ========== */
async function loadInbox() {
  if (!CURRENT_USER_ID) return;

  try {
    const res = await fetch(`https://swaptayo.com:3000/chat/inbox/${CURRENT_USER_ID}`);
    if (!res.ok) throw new Error("Failed to load inbox");

    const conversations = await res.json();
    console.log("📩 Inbox data:", conversations);

    const inboxListContainer = document.getElementById("inbox-container");
    if (!inboxListContainer) {
      console.error("❌ Inbox container not found in DOM!");
      return;
    }
    inboxListContainer.innerHTML = '';

    for (const conv of conversations) {
      const s = n(conv.sender_id);
      const r = n(conv.recipient_id);

      const otherUserId = (s === n(CURRENT_USER_ID)) ? r : s;
      if (!otherUserId || Number.isNaN(otherUserId)) {
        console.warn("⚠️ Skipping convo, no valid otherUserId:", conv);
        continue;
      }

// Fetch pretty name + profile image
let otherUserName = `User #${otherUserId}`;
let otherUserPic = null;

try {
  const profileRes = await fetch(`https://swaptayo.com/PHP/get_user_by_id.php?id=${otherUserId}`);
  if (profileRes.ok) {
    const u = await profileRes.json();
    if (u && u.first_name) {
      otherUserName = `${u.first_name} ${u.last_name}`;
    }

if (u && u.profile_picture_url) {
  // Gawin siyang absolute URL kasi relative yung binabalik ng PHP
  otherUserPic = u.profile_picture_url.startsWith("http")
    ? u.profile_picture_url
    : `https://swaptayo.com/${u.profile_picture_url.replace("../", "")}`;
}

  }
} catch (err) {
  console.error("Profile fetch error:", err);
}



      
// ✅ Create chat preview
// ✅ Create chat preview
const chatPreview = document.createElement('div');
chatPreview.className =
  "chat-preview flex items-center p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors duration-200";
chatPreview.dataset.recipientId = otherUserId;
chatPreview.dataset.recipientName = otherUserName;

// 👉 compute preview text
let previewText = "[Sent a file]";
if (conv.last_message && conv.last_message.trim() !== "") {
  previewText = conv.last_message;
} else if (conv.last_type === "image") {
  previewText = "Sent File";
} else if (conv.last_type === "file") {
  previewText = "📎 File";
}

// 🔹 unread
const hasUnread = (unreadCounts[otherUserId] || 0) > 0;
const nameClass = hasUnread ? "font-bold text-gray-900" : "font-semibold text-gray-800";
const previewClass = hasUnread ? "font-bold text-gray-900" : "text-sm text-gray-500";

// ✅ Use profile image if available, else default icon
chatPreview.innerHTML = `
  <div class="user-avatar w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mr-3 overflow-hidden">
    ${
otherUserPic
  ? `<img src="${otherUserPic}" class="w-full h-full object-cover"
          onerror="this.onerror=null;this.src='/IMAGE/default_avatar.png';" />`
  : `<i class="fas fa-user text-blue-800"></i>`

    }
  </div>
  <div>
    <p class="${nameClass}">${otherUserName}</p>
    <p class="${previewClass}">${previewText}</p>
  </div>
`;
chatPreview.addEventListener('click', async () => {
  ACTIVE_CHAT_USER_ID = otherUserId;
  ACTIVE_CHAT_USER_NAME = otherUserName;

  // Reset unread count for this conversation
// Reset unread count and broadcast to other tabs
unreadCounts[otherUserId] = 0;
saveUnreadCounts();
updateMessageBadge();
window.dispatchEvent(new Event("storage")); // 🔔 notify other tabs/pages


  joinChatRoom();
  await loadMessages();
});



      inboxListContainer.appendChild(chatPreview);
    }
  } catch (err) {
    console.error("Error loading inbox:", err);
    showCustomMessage("Failed to load inbox.", "error");
  }
}

/* ---------- SOCKET ---------- */
async function initChat() {
  if (!CURRENT_USER_ID) await fetchCurrentUser();
  if (!CURRENT_USER_ID) return;

  socket = io("https://swaptayo.com:3000", { auth: { userId: CURRENT_USER_ID } });
  socket.on("connect", () => {
    console.log("✅ Connected to socket");
    // 👉 DITO dapat
    socket.emit("registerUser", CURRENT_USER_ID);
  });


socket.on("chat", (msg) => {
  console.log("📩 Received chat:", msg);

  // Ignore unread counting if ako ang sender
  if (msg.sender_id === CURRENT_USER_ID) {
    if (ACTIVE_CHAT_USER_ID && msg.recipient_id === ACTIVE_CHAT_USER_ID) {
      appendChatMessage(msg);
      smartScrollToBottom();
    }
    return;
  }

  const chatWith = msg.sender_id;

  // If I’m chatting with this user, just display it (no badge)
  if (chatWith === ACTIVE_CHAT_USER_ID) {
    appendChatMessage(msg);
    smartScrollToBottom();
  } 
  // Otherwise, add unread count and show badge
else {
  unreadCounts[chatWith] = (unreadCounts[chatWith] || 0) + 1;
  saveUnreadCounts();
  updateMessageBadge();
  window.dispatchEvent(new Event("storage")); // 🔔 sync with other pages
}


  // Reload inbox list to show latest message previews
  loadInbox();
});



}

/* ---------- DOM READY ---------- */
document.addEventListener('DOMContentLoaded', async () => {
  loadUnreadCounts();   // restore from localStorage
  updateMessageBadge(); // refresh badge UI immediately
  await fetchCurrentUser();
  if (!CURRENT_USER_ID) return;

  await initChat();
  await loadInbox();

  const urlParams = new URLSearchParams(window.location.search);
  const toUserId = urlParams.get("to");
  if (toUserId) {
    await fetchRecipientProfile(toUserId);
    joinChatRoom();
    await loadMessages();
  }

  const sendBtn = document.getElementById("send-message-button");
  const input = document.getElementById("message-input");
  const fileInput = document.getElementById("file-input");

  if (sendBtn) {
    sendBtn.addEventListener("click", sendMessage);
  }

  if (input) {
    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sendMessage();
      }
    });
  }

 /* ✅ File Upload Handling */
if (fileInput) {
  fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    // Show preview modal instead of auto-send
    const modal = document.getElementById("image-upload-modal");
    const preview = document.getElementById("image-preview");
    const fileNameEl = document.getElementById("image-file-name");

    if (file.type.startsWith("image/")) {
      preview.src = URL.createObjectURL(file);
      preview.classList.remove("hidden");
    } else {
      preview.src = "";
      preview.classList.add("hidden");
    }
    fileNameEl.textContent = file.name;
    modal.classList.remove("hidden"); // show modal


    // Save selected file globally
    window._selectedFile = file;
  });
}

// Confirm send image
const confirmBtn = document.getElementById("confirm-send-image");
if (confirmBtn) {
  confirmBtn.addEventListener("click", async () => {
    const file = window._selectedFile;
    if (!file) return;

    if (!ACTIVE_CHAT_USER_ID || ACTIVE_CHAT_USER_ID === CURRENT_USER_ID) {
      showCustomMessage("❌ Please select a valid recipient.", "error");
      return;
    }

    const chat_id = [CURRENT_USER_ID, ACTIVE_CHAT_USER_ID].sort((a, b) => a - b).join("-");
    const formData = new FormData();
    formData.append("image", file);
    formData.append("sender_id", CURRENT_USER_ID);
    formData.append("recipient_id", ACTIVE_CHAT_USER_ID);
    formData.append("chat_id", chat_id);

    try {
      const res = await fetch("https://swaptayo.com:3000/chat/upload", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      console.log("📤 File uploaded:", data);

      if (data.image_url || data.message) {
        smartScrollToBottom(true);
      }
    } catch (err) {
      console.error("Upload error:", err);
      showCustomMessage("❌ File upload failed.", "error");
    }

    // Reset
    document.getElementById("image-upload-modal").classList.add("hidden"); // keep as is ✅

    document.getElementById("file-input").value = "";
    window._selectedFile = null;
  });
}

// Cancel image send
const cancelBtn = document.getElementById("cancel-send-image");
if (cancelBtn) {
  cancelBtn.addEventListener("click", () => {
    document.getElementById("image-upload-modal").classList.add("hidden"); // keep as is ✅

    document.getElementById("file-input").value = "";
    window._selectedFile = null;
  });
}

  /* 🔹 Toggle between inbox and chat on mobile */
  const backBtn = document.getElementById("backToInbox");
  const inbox = document.querySelector(".inbox-list");
  const chat = document.querySelector(".chat-window");

  document.addEventListener("click", (e) => {
    const preview = e.target.closest(".chat-preview");
    if (preview && window.innerWidth <= 768) {
      inbox.style.display = "none";
      chat.classList.add("active");
      backBtn.classList.remove("hidden");
    }
  });

  if (backBtn) {
    backBtn.addEventListener("click", () => {
      chat.classList.remove("active");
      inbox.style.display = "block";
      backBtn.classList.add("hidden");
    });
  }

  /* 🔔 Notifications Badge (same as homepage) */
const bellIcon = document.querySelector(".fa-bell");
  if (bellIcon) {
    const bellWrapper = bellIcon.parentElement;
    bellWrapper.style.position = "relative";

    // Gumawa ng badge kung wala pa
    let notifBadge = document.getElementById("notif-badge");
    if (!notifBadge) {
      notifBadge = document.createElement("span");
      notifBadge.id = "notif-badge";
      notifBadge.style.cssText = `
        background:red;
        color:white;
        border-radius:50%;
        padding:2px 6px;
        font-size:12px;
        position:absolute;
        top:0;
        right:0;
        display:none;
      `;
      bellWrapper.appendChild(notifBadge);
    }

    // Function para i-update badge
    async function updateNotifBadge() {
      try {
        const res = await fetch("/PHP/get_notifications.php", {
          credentials: "include"
        });
        const data = await res.json();

        if (data?.success && Number(data.unread_count) > 0) {
          notifBadge.textContent = data.unread_count;
          notifBadge.style.display = "inline-block";
        } else {
          notifBadge.style.display = "none";
        }
      } catch (err) {
        console.error("❌ Error loading notifications:", err);
      }
    }

    updateNotifBadge();              // Initial load
    setInterval(updateNotifBadge, 30000); // Auto refresh every 30s
  }
});


/* ---------- RENDER A MESSAGE ---------- */
function appendChatMessage(msg) {
  const wrap = document.getElementById("chat-messages");
  if (!wrap) return;

  const bubble = document.createElement("div");
  bubble.classList.add("message-bubble", (msg.sender_id === CURRENT_USER_ID) ? "sent" : "received");

  // ✅ Check if may image/file
  if (msg.image_url) {
    const ext = msg.image_url.split('.').pop().toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) {
      const img = document.createElement("img");
      img.src = msg.image_url;
      img.classList.add("max-w-full", "h-auto", "rounded-lg", "mb-2");
      bubble.appendChild(img);
    } else {
      const link = document.createElement("a");
      link.href = msg.image_url;
      link.target = "_blank";
      link.textContent = "📎 Download File";
      link.classList.add("text-blue-600", "underline");
      bubble.appendChild(link);
    }
  }

  // ✅ Normal text message
  if (msg.message) {
    const p = document.createElement("p");
    p.textContent = msg.message;
    bubble.appendChild(p);
  }

  wrap.appendChild(bubble);
}


/* ---------- SEND MESSAGE ---------- */
function sendMessage() {
  const input = document.getElementById("message-input");
  if (!input) return;

  const message = input.value.trim();
  if (!message) return;

  if (!ACTIVE_CHAT_USER_ID || ACTIVE_CHAT_USER_ID === CURRENT_USER_ID) {
    showCustomMessage("❌ Please select a valid recipient.", "error");
    return;
  }

  const chat_id = [CURRENT_USER_ID, ACTIVE_CHAT_USER_ID].sort((a,b)=>a-b).join("-");
  const payload = { chat_id, sender_id: CURRENT_USER_ID, recipient_id: ACTIVE_CHAT_USER_ID, message };

  console.log("➡️ Sending chat:", payload);
  if (socket && socket.connected) {
    socket.emit("chat", payload);
  } else {
    showCustomMessage("Connection error. Please refresh.", "error");
  }
  input.value = "";
}

/* ---------- JOIN ROOM ---------- */
function joinChatRoom() {
  if (!CURRENT_USER_ID || !ACTIVE_CHAT_USER_ID || !socket) return;
  const chat_id = [CURRENT_USER_ID, ACTIVE_CHAT_USER_ID].sort((a,b)=>a-b).join("-");
  socket.emit("joinRoom", chat_id);
}

/* ---------- REPORT FEATURE ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const reportIcon = document.getElementById("report-icon");
  const reportModal = document.getElementById("reportModal");
  const cancelReportBtn = document.getElementById("cancelReport");
  const reportForm = document.getElementById("reportForm");

  if (reportIcon && reportModal && reportForm) {
    // Open modal
    reportIcon.addEventListener("click", () => {
      if (!CURRENT_USER_ID || !ACTIVE_CHAT_USER_ID) {
        showCustomMessage("⚠️ Please select a user to report.", "error");
        return;
      }

      document.getElementById("reportFrom").value = CURRENT_USER_NAME || `User #${CURRENT_USER_ID}`;
      document.getElementById("reportTo").value = ACTIVE_CHAT_USER_NAME || `User #${ACTIVE_CHAT_USER_ID}`;
      reportModal.classList.remove("hidden");
    });

    // Close modal
    cancelReportBtn.addEventListener("click", () => {
      reportModal.classList.add("hidden");
    });

    // Submit report
    reportForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fromUser = CURRENT_USER_ID;
  const toUser = ACTIVE_CHAT_USER_ID;
  const fromName = CURRENT_USER_NAME;
  const toName = ACTIVE_CHAT_USER_NAME;
  const reason = document.getElementById("reportReason").value;
  const message = document.getElementById("reportMessage").value.trim();

  if (!reason) {
    showCustomMessage("⚠️ Please select a reason.", "error");
    return;
  }

  const formData = new FormData();
  formData.append("reporter_id", fromUser);
  formData.append("reported_id", toUser);
  formData.append("reporter_name", fromName);
  formData.append("reported_name", toName);
  formData.append("reason", reason);
  formData.append("message", message);

  try {
    const res = await fetch("https://swaptayo.com/PHP/save_report.php", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    console.log(data); // 🔍 Check this in console

    if (data.success) {
      showCustomMessage("✅ Report submitted successfully!", "success");
      reportModal.classList.add("hidden");
      reportForm.reset();
    } else {
      showCustomMessage(data.message || "Failed to submit report.", "error");
    }
  } catch (err) {
    console.error("Report error:", err);
    showCustomMessage("❌ Server error while submitting report.", "error");
  }
});

  }
});

  
