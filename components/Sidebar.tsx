"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  FilePlus,
  History,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Moon,
  Sun,
  Monitor,
  GraduationCap,
  Clock,
  X,
} from "lucide-react";
import type { Stage } from "@/lib/types";
import { modelsFor, type ThemeMode } from "@/lib/settings";

type Props = {
  stage: Stage;
  onNavigate: (stage: Stage) => void;
  onOpenSettings: () => void;
  modelName: string;
  hasKey: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLogoutRequest: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  userEmail?: string;
  userName?: string;
  isMobile?: boolean;
};

const NAV_ITEMS: {
  key: Stage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "new-evaluation", label: "New Evaluation", icon: FilePlus },
  { key: "history", label: "Evaluation History", icon: History },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({
  stage,
  onNavigate,
  onOpenSettings,
  modelName,
  hasKey,
  theme,
  onToggleTheme,
  onLogoutRequest,
  isCollapsed,
  onToggleCollapse,
  userEmail = "evaluator@institution.edu",
  userName = "Dhanush Gopi",
  isMobile = false,
}: Props) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  React.useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const modelLabel =
    modelsFor("sk-or-")
      .concat(modelsFor("AIzaSy"))
      .find((m) => m.id === modelName)?.label ||
    modelName ||
    "Nemotron 3.5 Super VL (free)";

  const currentThemeIcon =
    theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;

  return (
    <aside
      className={`${
        isMobile
          ? "flex h-full w-full flex-col bg-[var(--canvas)] text-[var(--ink)] select-none overflow-y-auto"
          : `hidden md:flex h-full flex-col border-r border-[var(--border)] bg-[var(--canvas)]/85 backdrop-blur-xl transition-all duration-200 relative select-none ${
              isCollapsed ? "w-18" : "w-64"
            }`
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b border-[var(--border-subtle)]">
        <Link
          href="/"
          className="flex items-center gap-3 overflow-hidden text-left focus-visible:outline-none cursor-pointer group"
          title="Go to Homepage"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--canvas)] group-hover:opacity-90 transition-opacity">
            <GraduationCap className="h-4.5 w-4.5" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <span className="font-serif text-[17px] font-normal tracking-tight text-[var(--ink)] group-hover:opacity-90 transition-opacity">
                VedaAI
              </span>
              <p className="truncate text-[11px] font-sans text-[var(--slate)]">
                Editorial Grader
              </p>
            </div>
          )}
        </Link>

        {/* Close button for mobile or Collapse toggle button for desktop */}
        {isMobile ? (
          <button
            onClick={onToggleCollapse}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--mist)] transition-colors cursor-pointer"
            title="Close navigation"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--mist)] transition-colors cursor-pointer"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {/* Main Navigation List */}
      <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            stage === item.key ||
            (item.key === "new-evaluation" &&
              (stage === "upload" || stage === "processing"));

          return (
            <div key={item.key} className="relative group">
              <button
                onClick={() => {
                  if (item.key === "settings") {
                    onOpenSettings();
                  } else {
                    onNavigate(item.key);
                  }
                }}
                onMouseEnter={() => setHoveredItem(item.key)}
                onMouseLeave={() => setHoveredItem(null)}
                className={`flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-[14px] font-sans font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[var(--ink)] text-[var(--canvas)]"
                    : "text-[var(--slate)] hover:bg-[var(--mist)] hover:text-[var(--ink)]"
                } ${isCollapsed ? "justify-center px-0" : ""}`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!isCollapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </button>

              {/* Tooltip on collapse */}
              {isCollapsed && hoveredItem === item.key && (
                <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2.5 z-50 whitespace-nowrap rounded-lg bg-[var(--ink)] px-2.5 py-1 text-xs font-sans font-medium text-[var(--canvas)] shadow-md">
                  {item.label}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Model & API Status Pill */}
      {!isCollapsed && (
        <div className="px-3 py-2">
          <button
            onClick={onOpenSettings}
            className="w-full rounded-[16px] border border-[var(--border)] bg-[var(--mist)] p-3.5 text-left transition-colors hover:opacity-90 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-sans font-medium uppercase tracking-[0.04em] text-[var(--ash)]">
                Active Engine
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--ink)]" />
            </div>
            <p className="mt-1.5 truncate text-[12px] font-sans font-medium text-[var(--ink)]">
              {modelLabel}
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] font-sans text-[var(--slate)]">
              <span>{hasKey ? "Key active" : "Using session key"}</span>
              <span className="text-[var(--ink)] font-medium">Configure →</span>
            </div>
          </button>
        </div>
      )}

      {/* User & Actions Footer */}
      <div className="p-3 border-t border-[var(--border-subtle)] space-y-2">
        {/* Quick Utilities: Theme Switcher & Logout */}
        <div
          className={`flex items-center gap-1.5 ${
            isCollapsed ? "flex-col justify-center" : "justify-between px-1"
          }`}
        >
          <button
            onClick={onToggleTheme}
            suppressHydrationWarning
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--slate)] hover:bg-[var(--mist)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            title={`Current theme: ${theme}. Click to switch.`}
            aria-label="Toggle theme"
          >
            {React.createElement(currentThemeIcon, { className: "h-4 w-4" })}
          </button>

          {!isCollapsed && (
            <span className="text-[12px] font-sans capitalize text-[var(--slate)]">
              {theme} theme
            </span>
          )}

          <button
            onClick={onLogoutRequest}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--slate)] hover:bg-[var(--mist)] hover:text-[var(--ink)] transition-colors cursor-pointer"
            title="Sign out / reset workspace"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        {/* Live Date & Time Widget */}
        {!isCollapsed && currentTime && (
          <div
            suppressHydrationWarning
            className="flex items-center justify-between px-3 py-1.5 rounded-full bg-[var(--mist)] text-[11px] font-sans text-[var(--slate)] border border-[var(--border)] transition-colors"
          >
            <span className="flex items-center gap-1.5 text-[var(--ink)] font-medium tabular-nums">
              <Clock className="h-3 w-3 text-emerald-500" />
              {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
            <span className="truncate text-[var(--slate)] text-[10px]">
              {currentTime.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}
            </span>
          </div>
        )}

        {/* Profile Card */}
        <button
          onClick={onOpenSettings}
          className={`flex w-full items-center gap-3 rounded-full p-2 text-left transition-colors hover:bg-[var(--mist)] cursor-pointer ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--mist)] text-[var(--ink)] font-sans font-medium text-xs border border-[var(--border)]">
            {userName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-sans font-medium text-[var(--ink)]">
                {userName}
              </p>
              <p className="truncate text-[11px] font-sans text-[var(--slate)]">
                {userEmail}
              </p>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
