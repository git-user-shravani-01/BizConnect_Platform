"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiBell,
  FiBriefcase,
  FiCalendar,
  FiChevronDown,
  FiChevronRight,
  FiHeart,
  FiInfo,
  FiMapPin,
  FiMessageSquare,
  FiPaperclip,
  FiPhone,
  FiSearch,
  FiSend,
  FiSettings,
  FiShield,
  FiStar,
  FiTag,
  FiUser,
  FiX,
  FiMoreVertical,
  FiPackage,
  FiHome,
  FiLogOut,
} from "react-icons/fi";

import {
  getConversation,
  getUserMessages,
  markConversationRead,
  sendMessage,
} from "@/services/messageService";

const MAIN_NAV = [
  { label: "Explore", href: "/explore", icon: FiSearch },
  { label: "Businesses", href: "/businesses", icon: FiBriefcase },
  { label: "Services", href: "/services", icon: FiSettings },
  { label: "Products", href: "/user/products", icon: FiPackage },
  { label: "Deals & Offers", href: "/deals", icon: FiTag },
  { label: "Events", href: "/events", icon: FiCalendar },
  { label: "Blog", href: "/blog", icon: FiInfo },
];

const ACCOUNT_NAV = [
  { label: "My Profile", href: "/user/profile", icon: FiUser },
  { label: "Messages", href: "/user/messages", icon: FiMessageSquare },
  { label: "My Enquiries", href: "/user/enquiries", icon: FiBriefcase },
  { label: "Reviews", href: "/user/reviews", icon: FiStar },
  { label: "Favorites", href: "/user/favorites", icon: FiHeart },
  { label: "My Addresses", href: "/user/addresses", icon: FiHome },
  { label: "Notifications", href: "/user/notifications", icon: FiBell },
];

const SETTINGS_NAV = [
  { label: "Account & Settings", href: "/user/settings", icon: FiSettings },
  { label: "Privacy & Security", href: "/user/privacy", icon: FiShield },
  { label: "Payment Methods", href: "/user/payments", icon: FiBriefcase },
];

function idOf(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value._id || value.id || "";
}

function getUser() {
  if (typeof window === "undefined") return null;
  try {
    const value = localStorage.getItem("user");
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function normalizeMessages(raw) {
  const rows = Array.isArray(raw) ? raw : raw?.data || [];
  return rows.filter(Boolean);
}

function partyOf(message, userId) {
  const sender = message?.sender;
  const receiver = message?.receiver;
  const senderId = idOf(sender);
  const receiverId = idOf(receiver);
  const isMine = senderId === userId;
  const other = isMine ? receiver : sender;
  return {
    isMine,
    id: idOf(other),
    name: other?.businessName || other?.fullName || other?.name || "Business",
    logo: other?.logo || other?.profileImage || "",
  };
}

function formatTime(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function initials(name) {
  return (name || "B")
    .split(" ")
    .map((x) => x[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function MessagesPage() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState("");
  const [conversation, setConversation] = useState([]);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("messages");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [newBusinessId, setNewBusinessId] = useState("");
  const [newBusinessName, setNewBusinessName] = useState("");
  const [newText, setNewText] = useState("");
  const [notice, setNotice] = useState("");
  const [blocked, setBlocked] = useState(false);
  const chatBodyRef = useRef(null);

  useEffect(() => {
    const stored = getUser();
    setUser(stored);
  }, []);

  useEffect(() => {
    if (!user) return;

    const userId = idOf(user);
    if (!userId) {
      setLoading(false);
      setError("User ID is missing. Please login again.");
      return;
    }

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError("");
      const result = await getUserMessages(userId);

      if (cancelled) return;

      if (!result?.success) {
        setError(result?.message || "Unable to load messages.");
        setMessages([]);
      } else {
        setMessages(normalizeMessages(result.data));
      }
      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const userId = idOf(user);

  const conversations = useMemo(() => {
    const map = new Map();

    messages.forEach((message) => {
      const cid =
        message?.conversationId ||
        `${idOf(message?.sender)}_${idOf(message?.receiver)}`;

      const other = partyOf(message, userId);
      const existing = map.get(cid);

      if (!existing) {
        map.set(cid, {
          id: cid,
          businessId:
            message?.business ||
            other.id ||
            idOf(message?.receiver) ||
            idOf(message?.sender),
          businessName: other.name,
          logo: other.logo,
          lastMessage: message.text || "",
          lastTime: message.createdAt,
          unread:
            message.read === false && idOf(message.sender) !== userId ? 1 : 0,
          messages: [message],
          type: message?.relatedType || message?.type || "business",
        });
      } else {
        existing.messages.push(message);
        if (
          !existing.lastTime ||
          new Date(message.createdAt) > new Date(existing.lastTime)
        ) {
          existing.lastTime = message.createdAt;
          existing.lastMessage = message.text || "";
        }
        if (message.read === false && idOf(message.sender) !== userId) {
          existing.unread += 1;
        }
      }
    });

    return Array.from(map.values()).sort(
      (a, b) => new Date(b.lastTime || 0) - new Date(a.lastTime || 0),
    );
  }, [messages, userId]);

  const activeConversation = useMemo(
    () =>
      conversations.find((item) => item.id === activeConversationId) ||
      conversations[0] ||
      null,
    [conversations, activeConversationId],
  );

  useEffect(() => {
    if (!activeConversationId && conversations[0]) {
      setActiveConversationId(conversations[0].id);
    }
  }, [conversations, activeConversationId]);

  useEffect(() => {
    if (!activeConversationId) return;

    const current = conversations.find(
      (item) => item.id === activeConversationId,
    );
    if (!current) return;

    const key = `bizconnect_blocked_${current.businessId}`;
    setBlocked(
      typeof window !== "undefined" && localStorage.getItem(key) === "true",
    );

    let cancelled = false;

    // Show the messages already loaded with the conversation immediately.
    setChatLoading(false);
    setConversation(current.messages || []);

    const loadConversation = async () => {
      // Refresh in the background only. Never let this request control the chat UI.
      try {
        const result = await Promise.race([
          getConversation(current.id),
          new Promise((resolve) =>
            setTimeout(() => resolve({ success: false }), 5000),
          ),
        ]);

        if (!cancelled && result?.success) {
          const refreshed = normalizeMessages(result.data);
          // Never replace working messages with an empty/invalid response.
          if (refreshed.length > 0) {
            setConversation(refreshed);
          }
        }
      } catch (error) {
        console.warn("Conversation refresh skipped:", error);
      }

      // Read status is also non-blocking.
      try {
        await Promise.race([
          markConversationRead(current.id),
          new Promise((resolve) => setTimeout(resolve, 3000)),
        ]);
      } catch (error) {
        console.warn("Mark conversation read skipped:", error);
      }

      if (!cancelled) {
        setMessages((prev) =>
          prev.map((item) =>
            item.conversationId === current.id ? { ...item, read: true } : item,
          ),
        );
      }
    };

    loadConversation();

    return () => {
      cancelled = true;
    };
  }, [activeConversationId]);

  // Only move to the bottom when the user opens a different conversation.
  // Do NOT run this whenever messages refresh; that was preventing upward scrolling.
  useEffect(() => {
    if (!activeConversationId) return;
    requestAnimationFrame(() => {
      if (chatBodyRef.current) {
        chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
      }
    });
  }, [activeConversationId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    let result = conversations;

    if (tab === "unread") {
      result = result.filter((item) => item.unread > 0);
    } else if (tab === "services") {
      result = result.filter((item) =>
        String(item.type).toLowerCase().includes("service"),
      );
    } else if (tab === "products") {
      result = result.filter((item) =>
        String(item.type).toLowerCase().includes("product"),
      );
    } else if (tab === "businesses") {
      result = result.filter((item) => item.businessId);
    }

    if (!q) return result;

    return result.filter(
      (item) =>
        item.businessName.toLowerCase().includes(q) ||
        item.lastMessage.toLowerCase().includes(q),
    );
  }, [conversations, search, tab]);

  const unreadCount = conversations.reduce((sum, x) => sum + x.unread, 0);

  const selectedParty = useMemo(() => {
    if (!activeConversation) return null;

    const last = [...conversation]
      .reverse()
      .find(
        (item) =>
          idOf(item.sender) === userId || idOf(item.receiver) === userId,
      );

    if (last) return partyOf(last, userId);

    return {
      name: activeConversation.businessName,
      logo: activeConversation.logo,
      id: activeConversation.businessId,
    };
  }, [activeConversation, conversation, userId]);

  const send = async () => {
    const text = draft.trim();
    if (!text || !activeConversation || sending || blocked) return;

    const receiverId = activeConversation.businessId;
    if (!userId || !receiverId) return;

    setSending(true);

    const payload = {
      sender: userId,
      senderType: "User",
      receiver: receiverId,
      receiverType: "Business",
      business: receiverId,
      conversationId: activeConversation.id,
      text,
    };

    const result = await sendMessage(payload);

    if (result?.success) {
      const created = result.data || {
        ...payload,
        _id: `local-${Date.now()}`,
        createdAt: new Date().toISOString(),
        read: false,
      };

      setConversation((prev) => [...prev, created]);
      setMessages((prev) => [...prev, created]);
      setDraft("");
      requestAnimationFrame(() => {
        if (chatBodyRef.current) {
          chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
      });
    } else {
      setNotice(result?.message || "Message could not be sent.");
    }

    setSending(false);
  };

  const createNewMessage = async () => {
    const receiverId = newBusinessId.trim();
    const text = newText.trim();

    if (!receiverId || !text || !userId) {
      setNotice("Enter a Business ID and message.");
      return;
    }

    setSending(true);

    const conversationId = `${userId}_${receiverId}`;

    const result = await sendMessage({
      sender: userId,
      senderType: "User",
      receiver: receiverId,
      receiverType: "Business",
      business: receiverId,
      conversationId,
      text,
    });

    if (result?.success) {
      const created = result.data;
      setMessages((prev) => [...prev, created]);
      setConversation([created]);
      setActiveConversationId(conversationId);
      requestAnimationFrame(() => {
        if (chatBodyRef.current) {
          chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
      });
      setShowNew(false);
      setNewBusinessId("");
      setNewBusinessName("");
      setNewText("");
      setNotice("Message sent successfully.");
    } else {
      setNotice(result?.message || "Unable to start conversation.");
    }

    setSending(false);
  };

  const toggleBlock = () => {
    if (!activeConversation) return;

    const key = `bizconnect_blocked_${activeConversation.businessId}`;

    if (blocked) {
      localStorage.removeItem(key);
      setBlocked(false);
      setNotice("Business unblocked.");
    } else {
      localStorage.setItem(key, "true");
      setBlocked(true);
      setNotice("Business blocked on this account.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const currentName = user?.fullName || user?.name || "User";

  return (
    <div className="messages-page">
      <style jsx global>{`
        * {
          box-sizing: border-box;
        }
        html,
        body {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }
        body {
          background: #fff;
          font-family: Inter, Arial, sans-serif;
          color: #101828;
        }
        a {
          text-decoration: none;
          color: inherit;
        }
        button,
        input {
          font: inherit;
        }

        .messages-page {
          width: 100%;
          height: 100vh;
          min-height: 0;
          display: flex;
          overflow: hidden;
          background: #fff;
          color: #14213d;
        }

        .user-sidebar {
          width: 222px;
          flex: 0 0 222px;
          min-height: 100vh;
          border-right: 1px solid #e8edf2;
          background: #fff;
          overflow-y: auto;
          position: relative;
          z-index: 10000;
          pointer-events: auto;
        }

        .brand {
          height: 86px;
          padding: 18px 20px;
          border-bottom: 1px solid #eef1f4;
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .brand-mark {
          width: 38px;
          height: 46px;
          border-radius: 20px 20px 22px 22px;
          background: #0d9f58;
          color: #fff;
          display: grid;
          place-items: center;
          font-size: 22px;
          font-weight: 800;
        }

        .brand-name {
          font-size: 20px;
          font-weight: 800;
          line-height: 1;
        }
        .brand-country {
          color: #0b9954;
          font-size: 13px;
          font-weight: 800;
          margin-top: 5px;
          letter-spacing: 0.5px;
        }

        .side-section {
          padding: 21px 12px 0;
        }
        .side-title {
          font-size: 11px;
          color: #566277;
          font-weight: 800;
          padding: 0 18px 10px;
          letter-spacing: 0.5px;
        }

        .side-link {
          height: 45px;
          padding: 0 16px;
          border-radius: 7px;
          display: flex;
          position: relative;
          z-index: 10001;
          pointer-events: auto;
          cursor: pointer;
          align-items: center;
          gap: 14px;
          color: #26334b;
          font-size: 13px;
          margin-bottom: 3px;
        }

        .side-link svg {
          width: 17px;
          height: 17px;
          flex: 0 0 17px;
        }
        .side-link:hover {
          background: #f1f8f4;
        }
        .side-link.active {
          color: #fff;
          background: #0aa052;
          font-weight: 700;
        }
        .side-link.active .badge {
          background: #dff4e9;
          color: #0a8c4a;
        }
        .badge {
          margin-left: auto;
          min-width: 22px;
          height: 22px;
          padding: 0 6px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: #dff2e8;
          color: #16864f;
          font-size: 11px;
          font-weight: 800;
        }

        .logout-side {
          margin: 18px 12px 28px;
          border-top: 1px solid #eef1f4;
          padding-top: 16px;
        }

        .main-shell {
          min-width: 0;
          min-height: 0;
          height: 100vh;
          flex: 1;
          display: flex;
          flex-direction: column;
          position: relative;
          z-index: 1;
          overflow: hidden;
        }
        .topbar {
          height: 86px;
          border-bottom: 1px solid #e8edf2;
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 0 22px;
        }

        .global-search {
          width: min(490px, 45vw);
          height: 47px;
          border: 1px solid #dfe5ea;
          border-radius: 8px;
          display: flex;
          align-items: center;
          padding: 0 15px;
          color: #6b778c;
          gap: 10px;
        }

        .global-search input {
          width: 100%;
          border: 0;
          outline: 0;
          color: #26334b;
          background: transparent;
          font-size: 13px;
        }

        .top-spacer {
          flex: 1;
        }
        .location {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #4e5a70;
        }
        .top-icon {
          border: 0;
          background: transparent;
          position: relative;
          color: #14213d;
          padding: 8px;
          cursor: pointer;
        }
        .top-count {
          position: absolute;
          top: 0;
          right: 0;
          min-width: 16px;
          height: 16px;
          border-radius: 9px;
          background: #e63946;
          color: #fff;
          font-size: 9px;
          display: grid;
          place-items: center;
          font-weight: 800;
        }
        .profile-top {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-left: 4px;
        }
        .avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          overflow: hidden;
          display: grid;
          place-items: center;
          background: #e6f5ee;
          color: #0a9951;
          font-weight: 800;
        }
        .avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .profile-top strong {
          display: block;
          font-size: 13px;
        }
        .profile-top span {
          display: block;
          color: #6d7788;
          font-size: 11px;
          margin-top: 3px;
        }

        .content {
          padding: 22px 20px 0;
          min-height: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .title-row h1 {
          margin: 0;
          font-size: 25px;
        }
        .title-row p {
          margin: 5px 0 0;
          color: #667085;
          font-size: 13px;
        }
        .new-btn {
          border: 0;
          background: #079a51;
          color: #fff;
          border-radius: 6px;
          padding: 10px 18px;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .tabs {
          display: flex;
          gap: 28px;
          border-bottom: 1px solid #e6ebef;
          height: 48px;
          align-items: flex-end;
        }
        .tab {
          border: 0;
          background: transparent;
          padding: 0 0 13px;
          cursor: pointer;
          color: #3d4960;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 7px;
          border-bottom: 2px solid transparent;
        }
        .tab.active {
          color: #0a9450;
          font-weight: 800;
          border-bottom-color: #0a9450;
        }
        .tab-count {
          background: #dff3e8;
          color: #0a8d4b;
          border-radius: 12px;
          padding: 2px 7px;
          font-size: 10px;
        }

        .workspace {
          display: grid;
          grid-template-columns: 345px minmax(420px, 1fr) 305px;
          flex: 1 1 auto;
          min-height: 0;
          height: auto;
          max-height: none;
          border: 1px solid #e2e7eb;
          border-top: 0;
          overflow: hidden;
        }

        .conversation-panel {
          border-right: 1px solid #e2e7eb;
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 0;
          overflow: hidden;
        }
        .conversation-search {
          padding: 12px;
          border-bottom: 1px solid #e8edf2;
          display: flex;
          gap: 8px;
        }
        .search-box {
          height: 40px;
          flex: 1;
          border: 1px solid #dfe5ea;
          border-radius: 7px;
          display: flex;
          align-items: center;
          padding: 0 11px;
          gap: 8px;
          color: #7b8494;
        }
        .search-box input {
          width: 100%;
          border: 0;
          outline: 0;
          font-size: 12px;
        }
        .filter-btn {
          width: 40px;
          border: 1px solid #dfe5ea;
          background: #fff;
          border-radius: 7px;
          cursor: pointer;
        }

        .conversation-list {
          overflow-y: auto;
          flex: 1;
        }
        .conversation {
          width: 100%;
          border: 0;
          border-left: 3px solid transparent;
          background: #fff;
          padding: 14px 13px;
          display: flex;
          gap: 10px;
          text-align: left;
          cursor: pointer;
          border-bottom: 1px solid #edf0f3;
        }
        .conversation:hover {
          background: #f8fbfa;
        }
        .conversation.selected {
          background: #eef9f3;
          border-left-color: #09a156;
        }
        .conversation-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          flex: 0 0 44px;
          background: #e6f4ed;
          color: #0a9750;
          display: grid;
          place-items: center;
          font-weight: 800;
          overflow: hidden;
        }
        .conversation-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .conversation-body {
          min-width: 0;
          flex: 1;
        }
        .conversation-top {
          display: flex;
          justify-content: space-between;
          gap: 7px;
        }
        .conversation-name {
          font-size: 13px;
          font-weight: 800;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .conversation-time {
          font-size: 10px;
          color: #687388;
          white-space: nowrap;
        }
        .conversation-last {
          margin-top: 6px;
          color: #69758a;
          font-size: 11px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .conversation-unread {
          margin-left: 6px;
          background: #078f4b;
          color: #fff;
          min-width: 18px;
          height: 18px;
          border-radius: 50%;
          display: inline-grid;
          place-items: center;
          font-size: 9px;
          font-weight: 800;
        }

        .chat-panel {
          min-width: 0;
          min-height: 0;
          display: flex;
          flex-direction: column;
          background: #fff;
          overflow: hidden;
        }
        .chat-header {
          height: 68px;
          border-bottom: 1px solid #e6ebef;
          padding: 0 16px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .chat-header-main {
          min-width: 0;
          flex: 1;
        }
        .chat-header-main strong {
          font-size: 15px;
        }
        .chat-header-main span {
          display: block;
          color: #7a8495;
          font-size: 11px;
          margin-top: 4px;
        }
        .chat-action {
          width: 38px;
          height: 38px;
          border: 1px solid #e0e6ea;
          background: #fff;
          border-radius: 7px;
          cursor: pointer;
          display: grid;
          place-items: center;
        }

        .chat-body {
          flex: 1 1 auto;
          min-height: 0;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 16px 22px;
          scroll-behavior: auto;
        }
        .date-label {
          width: fit-content;
          margin: 0 auto 20px;
          background: #f2f5f7;
          color: #7b8492;
          border-radius: 12px;
          padding: 5px 10px;
          font-size: 9px;
        }
        .message-row {
          display: flex;
          margin-bottom: 11px;
        }
        .message-row.mine {
          justify-content: flex-end;
        }
        .bubble {
          max-width: 72%;
          padding: 11px 13px;
          border-radius: 10px;
          font-size: 12px;
          line-height: 1.45;
          color: #192235;
          background: #f1f4f7;
        }
        .mine .bubble {
          background: #e5f6ed;
        }
        .bubble-time {
          display: block;
          text-align: right;
          margin-top: 5px;
          color: #778294;
          font-size: 9px;
        }
        .empty-chat {
          height: 100%;
          display: grid;
          place-items: center;
          color: #8a94a4;
          font-size: 13px;
        }

        .composer {
          min-height: 70px;
          border-top: 1px solid #e5eaee;
          padding: 12px 13px;
          display: flex;
          align-items: center;
          gap: 9px;
        }
        .attach-btn,
        .emoji-btn {
          border: 0;
          background: transparent;
          color: #7b8492;
          cursor: pointer;
          padding: 8px;
        }
        .composer-input {
          flex: 1;
          height: 42px;
          border: 1px solid #dce3e8;
          border-radius: 8px;
          outline: none;
          padding: 0 12px;
          font-size: 12px;
        }
        .send-btn {
          width: 42px;
          height: 42px;
          border: 0;
          border-radius: 8px;
          background: #0aa157;
          color: #fff;
          display: grid;
          place-items: center;
          cursor: pointer;
        }
        .send-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .business-panel {
          border-left: 1px solid #e2e7eb;
          min-height: 0;
          overflow-y: auto;
          overflow-x: hidden;
        }
        .business-cover {
          height: 145px;
          background: linear-gradient(135deg, #1f3f36, #0a7650);
          position: relative;
        }
        .business-cover::after {
          content: "";
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            45deg,
            transparent,
            transparent 25px,
            rgba(255, 255, 255, 0.04) 26px,
            rgba(255, 255, 255, 0.04) 27px
          );
        }
        .business-info {
          padding: 0 16px 18px;
          margin-top: -40px;
          position: relative;
          z-index: 1;
        }
        .large-logo {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: #eaf7f0;
          border: 4px solid #fff;
          display: grid;
          place-items: center;
          color: #0a9952;
          font-size: 23px;
          font-weight: 900;
          overflow: hidden;
        }
        .large-logo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .business-info h2 {
          margin: 13px 0 5px;
          font-size: 18px;
        }
        .verified {
          color: #0a9a52;
          font-size: 11px;
          margin-left: 5px;
        }
        .category {
          color: #667085;
          font-size: 12px;
        }
        .rating {
          margin-top: 8px;
          font-size: 12px;
        }
        .rating b {
          color: #f5a400;
        }
        .view-business {
          width: 100%;
          height: 39px;
          border: 1px solid #0a9b53;
          color: #078d4b;
          background: #fff;
          border-radius: 6px;
          font-weight: 700;
          cursor: pointer;
          margin-top: 13px;
        }
        .business-section {
          padding: 15px 16px;
          border-top: 1px solid #edf0f3;
        }
        .business-section h4 {
          margin: 0 0 9px;
          font-size: 12px;
        }
        .business-section p {
          margin: 0;
          color: #667085;
          font-size: 11px;
          line-height: 1.55;
        }
        .contact-line {
          display: flex;
          gap: 9px;
          margin: 9px 0;
          font-size: 11px;
          color: #5f6b7e;
          align-items: flex-start;
        }
        .related-card {
          border: 1px solid #e0e6ea;
          border-radius: 7px;
          padding: 10px;
          margin-top: 8px;
        }
        .related-card strong {
          display: block;
          font-size: 11px;
        }
        .related-card span {
          display: block;
          color: #778294;
          font-size: 10px;
          margin-top: 4px;
        }
        .open-related {
          margin-top: 8px;
          color: #0a9952;
          font-size: 10px;
          font-weight: 800;
        }
        .block-btn {
          width: 100%;
          height: 38px;
          border: 1px solid #ef4444;
          color: #dc2626;
          background: #fff;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(10, 20, 30, 0.35);
          display: grid;
          place-items: center;
          z-index: 50;
          padding: 20px;
        }
        .modal {
          width: min(500px, 100%);
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
          padding: 22px;
        }
        .modal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .modal-head h3 {
          margin: 0;
          font-size: 18px;
        }
        .modal-close {
          border: 0;
          background: transparent;
          cursor: pointer;
        }
        .field {
          margin-top: 15px;
        }
        .field label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          margin-bottom: 6px;
        }
        .field input,
        .field textarea {
          width: 100%;
          border: 1px solid #dfe5ea;
          border-radius: 7px;
          outline: 0;
          padding: 10px;
          font-size: 12px;
        }
        .field textarea {
          min-height: 100px;
          resize: vertical;
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          margin-top: 17px;
        }
        .cancel-btn {
          border: 1px solid #dfe5ea;
          background: #fff;
          padding: 9px 15px;
          border-radius: 6px;
          cursor: pointer;
        }
        .modal-send {
          border: 0;
          background: #079a51;
          color: #fff;
          padding: 9px 15px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 700;
        }

        .notice {
          position: fixed;
          right: 22px;
          bottom: 22px;
          background: #101828;
          color: #fff;
          padding: 11px 15px;
          border-radius: 7px;
          font-size: 12px;
          z-index: 80;
        }

        .state {
          padding: 30px;
          text-align: center;
          color: #667085;
          font-size: 13px;
        }
        .error-state {
          color: #c62828;
        }

        @media (max-width: 1200px) {
          .workspace {
            grid-template-columns: 300px minmax(400px, 1fr);
          }
          .business-panel {
            display: none;
          }
        }
        @media (max-width: 850px) {
          .user-sidebar {
            width: 74px;
            flex-basis: 74px;
          }
          .brand-name,
          .brand-country,
          .side-title,
          .side-link span,
          .badge {
            display: none;
          }
          .brand {
            justify-content: center;
            padding: 15px;
          }
          .side-link {
            justify-content: center;
            padding: 0;
          }
          .workspace {
            grid-template-columns: 250px 1fr;
          }
          .global-search {
            width: 40vw;
          }
        }
        @media (max-width: 650px) {
          .user-sidebar {
            display: none;
          }
          .topbar {
            padding: 0 12px;
          }
          .location,
          .profile-top {
            display: none;
          }
          .global-search {
            width: 100%;
          }
          .content {
            padding: 14px 8px 0;
          }
          .workspace {
            grid-template-columns: 1fr;
            height: auto;
            min-height: 0;
          }
          .conversation-panel {
            display: none;
          }
          .chat-panel {
            min-height: 0;
          }
          .title-row {
            align-items: flex-start;
            gap: 10px;
          }
          .tabs {
            gap: 15px;
            overflow-x: auto;
          }
        }
      `}</style>

      <aside className="user-sidebar">
        <Link href="/user/profile" className="brand">
          <div className="brand-mark">◉</div>
          <div>
            <div className="brand-name">BizConnect</div>
            <div className="brand-country">INDIA</div>
          </div>
        </Link>

        <div className="side-section">
          <div className="side-title">MAIN</div>
          {MAIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link className="side-link" href={item.href} key={item.href}>
                <Icon />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="side-section">
          <div className="side-title">MY ACCOUNT</div>
          {ACCOUNT_NAV.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/user/messages";
            return (
              <Link
                className={`side-link ${active ? "active" : ""}`}
                href={item.href}
                key={item.href}
              >
                <Icon />
                <span>{item.label}</span>
                {item.label === "Messages" && unreadCount > 0 && (
                  <span className="badge">{unreadCount}</span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="side-section">
          <div className="side-title">ACCOUNT & SETTINGS</div>
          {SETTINGS_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link className="side-link" href={item.href} key={item.href}>
                <Icon />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="side-section">
          <div className="side-title">HELP & SUPPORT</div>
          {[
            ["Help Center", "/help", FiInfo],
            ["Contact Support", "/support", FiMessageSquare],
            ["FAQs", "/faqs", FiInfo],
          ].map(([label, href, Icon]) => (
            <Link className="side-link" href={href} key={href}>
              <Icon />
              <span>{label}</span>
            </Link>
          ))}
        </div>

        <div className="logout-side">
          <button
            type="button"
            className="side-link"
            onClick={logout}
            style={{
              width: "100%",
              border: 0,
              background: "transparent",
              cursor: "pointer",
            }}
          >
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-shell">
        <header className="topbar">
          <div className="global-search">
            <FiSearch />
            <input placeholder="Search businesses, services, products..." />
          </div>

          <div className="top-spacer" />

          <div className="location">
            <FiMapPin />
            Pune
            <FiChevronDown />
          </div>

          <button className="top-icon" aria-label="Favorites">
            <FiHeart size={20} />
          </button>

          <button className="top-icon" aria-label="Messages">
            <FiMessageSquare size={20} />
            {unreadCount > 0 && (
              <span className="top-count">{unreadCount}</span>
            )}
          </button>

          <button className="top-icon" aria-label="Notifications">
            <FiBell size={20} />
            <span className="top-count">7</span>
          </button>

          <Link href="/user/profile" className="profile-top">
            <div className="avatar">
              {user?.profileImage ? (
                <img src={user.profileImage} alt="" />
              ) : (
                initials(currentName)
              )}
            </div>
            <div>
              <strong>{currentName}</strong>
              <span>View Profile</span>
            </div>
            <FiChevronRight />
          </Link>
        </header>

        <section className="content">
          <div className="title-row">
            <div>
              <h1>Messages</h1>
              <p>All your conversations in one place</p>
            </div>

            <button className="new-btn" onClick={() => setShowNew(true)}>
              <FiMessageSquare />
              New Message
            </button>
          </div>

          <div className="tabs">
            {[
              ["messages", "Messages", conversations.length],
              ["unread", "Unread", unreadCount],
              ["services", "Services"],
              ["products", "Products"],
              ["businesses", "Businesses"],
            ].map(([key, label, count]) => (
              <button
                key={key}
                className={`tab ${tab === key ? "active" : ""}`}
                onClick={() => setTab(key)}
              >
                {label}
                {typeof count === "number" && count > 0 && (
                  <span className="tab-count">{count}</span>
                )}
              </button>
            ))}
          </div>

          <div className="workspace">
            <section className="conversation-panel">
              <div className="conversation-search">
                <div className="search-box">
                  <FiSearch />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search conversations..."
                  />
                </div>
                <button className="filter-btn" title="Filter">
                  <FiSettings />
                </button>
              </div>

              <div className="conversation-list">
                {loading ? (
                  <div className="state">Loading conversations...</div>
                ) : error ? (
                  <div className="state error-state">{error}</div>
                ) : filtered.length === 0 ? (
                  <div className="state">No conversations found.</div>
                ) : (
                  filtered.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={`conversation ${activeConversationId === item.id ? "selected" : ""}`}
                      onClick={() => setActiveConversationId(item.id)}
                    >
                      <div className="conversation-avatar">
                        {item.logo ? (
                          <img src={item.logo} alt="" />
                        ) : (
                          initials(item.businessName)
                        )}
                      </div>

                      <div className="conversation-body">
                        <div className="conversation-top">
                          <span className="conversation-name">
                            {item.businessName}
                          </span>
                          <span className="conversation-time">
                            {formatTime(item.lastTime)}
                          </span>
                        </div>

                        <div className="conversation-last">
                          {item.lastMessage || "No messages yet"}
                          {item.unread > 0 && (
                            <span className="conversation-unread">
                              {item.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </section>

            <section className="chat-panel">
              {activeConversation ? (
                <>
                  <div className="chat-header">
                    <div className="conversation-avatar">
                      {selectedParty?.logo ? (
                        <img src={selectedParty.logo} alt="" />
                      ) : (
                        initials(selectedParty?.name)
                      )}
                    </div>

                    <div className="chat-header-main">
                      <strong>{selectedParty?.name || "Business"}</strong>
                      <span>Typically replies within 30 minutes</span>
                    </div>

                    <button className="chat-action" title="Call">
                      <FiPhone />
                    </button>
                    <button className="chat-action" title="Information">
                      <FiInfo />
                    </button>
                    <button className="chat-action" title="More">
                      <FiMoreVertical />
                    </button>
                  </div>

                  <div className="chat-body" ref={chatBodyRef}>
                    <div className="date-label">
                      {conversation.length
                        ? formatDate(conversation[0]?.createdAt)
                        : "Today"}
                    </div>

                    {chatLoading ? (
                      <div className="empty-chat">Loading conversation...</div>
                    ) : conversation.length === 0 ? (
                      <div className="empty-chat">
                        Start a conversation with this business.
                      </div>
                    ) : (
                      conversation.map((message, index) => {
                        const mine = idOf(message.sender) === userId;
                        return (
                          <div
                            className={`message-row ${mine ? "mine" : ""}`}
                            key={message._id || index}
                          >
                            <div className="bubble">
                              {message.text}
                              <span className="bubble-time">
                                {formatTime(message.createdAt)}
                                {mine ? "  ✓✓" : ""}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <div className="composer">
                    <button className="attach-btn" title="Attachment">
                      <FiPaperclip />
                    </button>

                    <input
                      className="composer-input"
                      value={draft}
                      disabled={blocked}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          send();
                        }
                      }}
                      placeholder={
                        blocked ? "Business is blocked" : "Type your message..."
                      }
                    />

                    <button
                      className="send-btn"
                      disabled={!draft.trim() || sending || blocked}
                      onClick={send}
                    >
                      <FiSend />
                    </button>
                  </div>
                </>
              ) : (
                <div className="empty-chat">
                  Select a conversation to start messaging.
                </div>
              )}
            </section>

            <aside className="business-panel">
              {activeConversation ? (
                <>
                  <div className="business-cover" />

                  <div className="business-info">
                    <div className="large-logo">
                      {selectedParty?.logo ? (
                        <img src={selectedParty.logo} alt="" />
                      ) : (
                        initials(selectedParty?.name)
                      )}
                    </div>

                    <h2>
                      {selectedParty?.name || "Business"}
                      <span className="verified">●</span>
                    </h2>

                    <div className="category">Business on BizConnect</div>
                    <div className="rating">
                      <b>4.6 ★</b> &nbsp; (128 reviews)
                    </div>

                    <Link
                      href={`/businesses/${activeConversation.businessId || ""}`}
                      className="view-business"
                    >
                      View Business
                    </Link>
                  </div>

                  <div className="business-section">
                    <h4>About</h4>
                    <p>
                      This business is available on BizConnect. Contact the
                      business through this conversation for services, products
                      and enquiries.
                    </p>
                  </div>

                  <div className="business-section">
                    <h4>Contact</h4>
                    <div className="contact-line">
                      <FiPhone /> Business contact available through profile
                    </div>
                    <div className="contact-line">
                      <FiMapPin /> Pune, Maharashtra
                    </div>
                  </div>

                  <div className="business-section">
                    <h4>Related to this chat</h4>
                    <div className="related-card">
                      <strong>
                        {conversation[0]?.relatedTitle ||
                          "Business Conversation"}
                      </strong>
                      <span>
                        {conversation[0]?.relatedId
                          ? `Reference ID: ${conversation[0].relatedId}`
                          : `Started ${formatDate(conversation[0]?.createdAt) || "today"}`}
                      </span>
                      <div className="open-related">Open →</div>
                    </div>
                  </div>

                  <div className="business-section">
                    <button className="block-btn" onClick={toggleBlock}>
                      {blocked ? "Unblock Business" : "Block Business"}
                    </button>
                  </div>
                </>
              ) : (
                <div className="state">Business information</div>
              )}
            </aside>
          </div>
        </section>
      </main>

      {showNew && (
        <div className="modal-backdrop" onMouseDown={() => setShowNew(false)}>
          <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>New Message</h3>
              <button className="modal-close" onClick={() => setShowNew(false)}>
                <FiX />
              </button>
            </div>

            <div className="field">
              <label>Business ID</label>
              <input
                value={newBusinessId}
                onChange={(e) => setNewBusinessId(e.target.value)}
                placeholder="Enter business ID"
              />
            </div>

            <div className="field">
              <label>Business Name (optional)</label>
              <input
                value={newBusinessName}
                onChange={(e) => setNewBusinessName(e.target.value)}
                placeholder="Enter business name"
              />
            </div>

            <div className="field">
              <label>Message</label>
              <textarea
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="Write your message..."
              />
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowNew(false)}>
                Cancel
              </button>
              <button
                className="modal-send"
                disabled={sending}
                onClick={createNewMessage}
              >
                {sending ? "Sending..." : "Send Message"}
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <button
          className="notice"
          onClick={() => setNotice("")}
          style={{ border: 0, cursor: "pointer" }}
        >
          {notice}
        </button>
      )}
    </div>
  );
}
