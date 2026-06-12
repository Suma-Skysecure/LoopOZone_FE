'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Bell, ChevronDown, X } from 'lucide-react';
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '@/services/user.service';

function formatRelativeTime(dateString) {
  if (!dateString) return '';
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  if (isNaN(diffMs)) return '';
  
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function ProfileHeaderActions({ initials, displayName }) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function initNotifications() {
      try {
        const res = await getUserNotifications();
        if (active && res && res.success) {
          setNotifications(res.notifications || []);
          setUnreadCount(res.unreadCount ?? 0);
        }
      } catch (err) {
        console.error("Failed to initialize notifications:", err);
      }
    }
    initNotifications();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      let active = true;
      async function refreshNotifications() {
        try {
          const res = await getUserNotifications();
          if (active && res && res.success) {
            setNotifications(res.notifications || []);
            setUnreadCount(res.unreadCount ?? 0);
          }
        } catch (err) {
          console.error("Failed to refresh notifications:", err);
        }
      }
      refreshNotifications();
      return () => {
        active = false;
      };
    }
  }, [isOpen]);

  const handleMarkAsRead = async (id) => {
    try {
      const res = await markNotificationAsRead(id);
      if (res.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await markAllNotificationsAsRead();
      if (res.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  };

  const handleDeleteNotification = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await deleteNotification(id);
      if (res.success) {
        setNotifications((prev) => {
          const target = prev.find((n) => n._id === id);
          if (target && !target.isRead) {
            setUnreadCount((count) => Math.max(0, count - 1));
          }
          return prev.filter((n) => n._id !== id);
        });
      }
    } catch (err) {
      console.error("Failed to delete notification:", err);
    }
  };

  const handleClearNotifications = async () => {
    try {
      await Promise.all(notifications.map((n) => deleteNotification(n._id)));
      setNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to clear notifications:", err);
    }
  };

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="relative flex size-11 items-center justify-center rounded-full border border-[#d8e3f0] bg-white text-[#10233f] shadow-[0_8px_24px_rgba(15,23,42,0.05)] sm:size-12 hover:bg-slate-50 transition"
          aria-label="Notifications"
        >
          <Bell className="size-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-[#ef4444] text-[11px] font-semibold text-white">
              {unreadCount}
            </span>
          )}
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-[20px] border border-[#dbe5f1] bg-white p-4 shadow-[0_16px_48px_rgba(16,35,63,0.12)] z-50">
            <div className="flex items-center justify-between border-b border-[#edf2ef] pb-3 mb-3">
              <span className="text-[16px] font-bold text-[#10233f]">Notifications</span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-[12px] font-semibold text-[#2f9364] hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {notifications.length === 0 ? (
                <div className="py-6 text-center text-[13px] text-[#64748b]">
                  No new notifications.
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n._id}
                    onClick={() => {
                      if (!n.isRead) {
                        handleMarkAsRead(n._id);
                      }
                    }}
                    className={`p-3 rounded-xl border border-slate-100 transition relative group ${
                      !n.isRead ? 'bg-slate-50/60 border-l-[3px] border-l-[#2f9364] cursor-pointer' : 'bg-white'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 pr-5">
                      <span className="text-[13px] font-bold text-[#31566a]">{n.title}</span>
                      <span className="text-[10px] text-[#8a8f98] whitespace-nowrap">{formatRelativeTime(n.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-[12px] text-[#64748b] leading-normal pr-5">{n.message}</p>
                    
                    <button
                      type="button"
                      onClick={(e) => handleDeleteNotification(e, n._id)}
                      className="absolute right-2 top-2 p-1 text-[#8a8f98] hover:text-[#ef4444] rounded-full hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition duration-150"
                      aria-label="Delete notification"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {notifications.length > 0 && (
              <div className="mt-3 border-t border-[#edf2ef] pt-3 flex justify-center">
                <button
                  type="button"
                  onClick={handleClearNotifications}
                  className="text-[12px] font-semibold text-[#ef4444] hover:underline"
                >
                  Clear all notifications
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="hidden h-10 w-px bg-[#d8e3f0] sm:block" />
      <div className="flex items-center gap-3 text-left">
        <span className="flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-[#10233f] to-[#2f9364] text-[14px] font-semibold text-white sm:size-12">
          {initials}
        </span>
        <div className="hidden sm:block">
          <div className="text-[12px] text-[#64748b]">Welcome back,</div>
          <div className="text-[15px] font-semibold text-[#10233f]">{displayName}</div>
        </div>
        <ChevronDown className="hidden size-5 text-[#10233f] sm:block" />
      </div>
    </div>
  );
}
