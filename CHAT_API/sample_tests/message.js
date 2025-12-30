const socket = io("http://localhost:3000");

async function loadMessages() {
    if (ACTIVE_CHAT_USER_ID) {
      const res = await fetch(`http://localhost:3000/chat/${CURRENT_USER_ID}/${ACTIVE_CHAT_USER_ID}`);
      const messages = await res.json();
      messages.forEach(appendMessage);
    }
}
  
// Load old messages when page opens
window.addEventListener("DOMContentLoaded", loadMessages);  

document.getElementById("send-message-button").addEventListener("click", () => {
  const input = document.getElementById("message-input");
  const message = input.value;

  if (message.trim() !== "") {
    socket.emit("chat", {
      sender_id: CURRENT_USER_ID,
      recipient_id: ACTIVE_CHAT_USER_ID,
      message
    });
    input.value = "";
  }
});

socket.on("chat", (msg) => {
  appendMessage(msg);
});

function appendMessage(msg) {
    const container = document.getElementById("chat-messages");
    const div = document.createElement("div");
    div.className = "message-bubble " + 
      (msg.sender_id === CURRENT_USER_ID ? "sent" : "received");
    div.textContent = msg.message;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}
  