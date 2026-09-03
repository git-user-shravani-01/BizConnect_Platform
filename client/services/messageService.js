const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const getHeaders = () => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

async function request(url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...getHeaders(),
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => ({
      success: false,
      message: "Invalid server response",
    }));

    if (!response.ok) {
      return {
        success: false,
        message: data.message || `Request failed (${response.status})`,
        data: data.data || null,
      };
    }

    return data;
  } catch (error) {
    console.error("Message API Error:", error);
    return {
      success: false,
      message: "Unable to connect to the server",
      data: null,
    };
  }
}

export const getUserMessages = (userId) => {
  if (!userId) {
    return Promise.resolve({
      success: false,
      message: "User ID is missing",
      data: [],
    });
  }

  return request(`${API_BASE}/messages/user/${userId}`);
};

export const getConversation = (conversationId) => {
  if (!conversationId) {
    return Promise.resolve({
      success: false,
      message: "Conversation ID is missing",
      data: [],
    });
  }

  return request(
    `${API_BASE}/messages/conversation/${encodeURIComponent(conversationId)}`,
  );
};

export const sendMessage = (payload) =>
  request(`${API_BASE}/messages`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const markConversationRead = (conversationId) =>
  request(
    `${API_BASE}/messages/conversation/${encodeURIComponent(
      conversationId,
    )}/read`,
    {
      method: "PATCH",
    },
  );
