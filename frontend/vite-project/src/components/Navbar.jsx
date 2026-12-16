
import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserRound,
  Settings,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  LayoutDashboard,
  BriefcaseBusiness,
  FileCheck2,
  Layers3,
  ArrowRight,
  Sparkles,
  ChevronDown,
  PanelTop,
} from "lucide-react";

import { useTheme } from "../contexts/ThemeContext";
import { isAuthenticated } from "../lib/auth";

const navLinks = [
  { path: "/viewtemplates", label: "Templates", icon: Layers3 },
  { path: "/my-portfolios", label: "My Portfolios", icon: LayoutDashboard },
  { path: "/career-tools", label: "Career Tools", icon: BriefcaseBusiness },
  { path: "/ats-checker", label: "ATS Checker", icon: FileCheck2 },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDarkMode, toggleTheme } = useTheme();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const loggedIn = isAuthenticated();

  const isActive = (path) =>
    location.pathname === path ||
    location.pathname.startsWith(`${path}/`);

  // Navbar scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close menus whenever the route changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  // Close menus with Escape
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Prevent background scrolling while the mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  const closeMenus = () => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await axios.post(
        "/api/auth/logout",
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );
    } catch (err) {
      console.error(
        "Logout error:",
        err.response?.data?.message || err.message
      );
    } finally {
      localStorage.removeItem("auth_token");
      closeMenus();
      setLoggingOut(false);
      navigate("/login", { replace: true });
    }
  };

  const handleNavigate = (path) => {
    closeMenus();
    navigate(path);
  };

  const linkClass = (active) =>
    `group relative flex items-center gap-2.5 rounded-xl px-3.5 py-2.5
    text-[13px] font-semibold transition-all duration-200
    ${
      active
        ? "bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-200/80 dark:bg-white/10 dark:text-white dark:ring-white/10"
        : "text-zinc-600 hover:bg-white/70 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
    }`;

  const ThemeButton = ({ compact = false }) => (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
      title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
      className={`group inline-flex shrink-0 items-center justify-center rounded-xl
      border border-zinc-200/80 bg-white/80 text-zinc-600 shadow-sm
      transition-all duration-200 hover:border-blue-300 hover:bg-blue-50
      hover:text-blue-700 active:scale-95
      dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300
      dark:hover:border-blue-400/30 dark:hover:bg-blue-500/10 dark:hover:text-blue-300
      ${compact ? "h-10 w-10" : "h-10 w-10"}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={isDarkMode ? "dark" : "light"}
          initial={{ opacity: 0, rotate: -35, scale: 0.7 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 35, scale: 0.7 }}
          transition={{ duration: 0.16 }}
          className="flex items-center justify-center"
        >
          {isDarkMode ? (
            <Sun className="h-[17px] w-[17px] text-amber-400" />
          ) : (
            <Moon className="h-[17px] w-[17px] text-indigo-600 dark:text-indigo-300" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );


const Brand = ({ mobile = false }) => (
  <Link
    to={loggedIn ? "/home" : "/"}
    onClick={closeMenus}
    aria-label="Portfolio.AI home"
    className={`group flex items-center gap-3 ${
      mobile ? "max-w-[190px]" : ""
    }`}
  >
    {/* Minimal geometric logo */}
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-500/20 bg-gradient-to-br from-blue-600 to-indigo-700 shadow-md shadow-blue-600/15 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lg group-hover:shadow-blue-600/25">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <path
          d="M9 30V10H19C25 10 29 13.5 29 19C29 24.5 25 28 19 28H15"
          stroke="white"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15 28L25 36"
          stroke="#BFDBFE"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          transform="translate(0 -5)"
        />
        <circle cx="30.5" cy="9.5" r="2.5" fill="#93C5FD" />
      </svg>
    </div>

    {/* Wordmark */}
    <div className="flex flex-col">
      <span className="text-[20px] font-extrabold leading-none tracking-[-0.065em] text-zinc-950 dark:text-white sm:text-[22px]">
        portfolio
        <span className="text-blue-600 dark:text-blue-400">.ai</span>
      </span>

      <span className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.19em] text-zinc-500 dark:text-zinc-400">
        Build your identity
      </span>
    </div>
  </Link>
);


  const DesktopNavLinks = () => (
    <div className="hidden items-center gap-1 rounded-2xl border border-zinc-200/70 bg-zinc-100/70 p-1 dark:border-white/[0.07] dark:bg-white/[0.035] lg:flex">
      {navLinks.map((link) => {
        const active = isActive(link.path);
        const Icon = link.icon;

        return (
          <Link
            key={link.path}
            to={link.path}
            data-assist-id={
              link.path === "/my-portfolios"
                ? "nav-my-portfolios"
                : link.path === "/viewtemplates"
                  ? "nav-templates"
                  : undefined
            }
            aria-current={active ? "page" : undefined}
            className={linkClass(active)}
          >
            <Icon
              className={`h-[15px] w-[15px] transition-colors ${
                active
                  ? "text-blue-600 dark:text-blue-400"
                  : "text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200"
              }`}
            />
            <span>{link.label}</span>
            {active && (
              <motion.span
                layoutId="navbar-active-indicator"
                className="absolute inset-0 -z-10 rounded-xl"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
          </Link>
        );
      })}
    </div>
  );

  const DesktopProfileMenu = () => (
    <div className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setProfileMenuOpen((open) => !open)}
        aria-expanded={profileMenuOpen}
        aria-haspopup="menu"
        className={`group inline-flex h-10 items-center gap-2 rounded-xl border px-3 transition-all duration-200 ${
          profileMenuOpen
            ? "border-blue-300 bg-blue-50 dark:border-blue-400/30 dark:bg-blue-500/10"
            : "border-zinc-200/80 bg-white/80 hover:border-zinc-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
        }`}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-sm">
          <UserRound className="h-4 w-4" />
        </span>

        <span className="text-xs font-bold text-zinc-800 dark:text-zinc-100">
          Account
        </span>

        <ChevronDown
          className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-200 ${
            profileMenuOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {profileMenuOpen && (
          <>
            <button
              type="button"
              aria-label="Close account menu"
              className="fixed inset-0 z-40 cursor-default"
              onClick={() => setProfileMenuOpen(false)}
            />

            <motion.div
              role="menu"
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute right-0 top-[calc(100%+12px)] z-50 w-64 origin-top-right overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/95 p-2 shadow-2xl shadow-zinc-950/10 backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-950/95 dark:shadow-black/30"
            >
              <div className="mb-2 rounded-xl bg-zinc-50 p-3 dark:bg-white/[0.04]">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                    <UserRound className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">
                      Your account
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                      Manage your profile
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => handleNavigate("/profile")}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/[0.07]"
              >
                <UserRound className="h-4 w-4 text-zinc-400" />
                My Profile
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => handleNavigate("/profile/edit")}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/[0.07]"
              >
                <Settings className="h-4 w-4 text-zinc-400" />
                Settings
              </button>

              <div className="my-2 border-t border-zinc-200 dark:border-white/10" />

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60 dark:text-rose-400 dark:hover:bg-rose-500/10"
              >
                <LogOut className="h-4 w-4" />
                {loggingOut ? "Signing out..." : "Sign out"}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <>
      <motion.nav
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
          isScrolled
            ? "border-zinc-200/80 bg-white/90 shadow-lg shadow-zinc-950/[0.035] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-zinc-950/85 dark:shadow-black/20"
            : "border-zinc-200/50 bg-white/75 backdrop-blur-xl dark:border-white/[0.05] dark:bg-zinc-950/65"
        }`}
      >
        <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <div className="flex shrink-0 items-center">
            <Brand />
          </div>

          {/* Desktop navigation */}
          {loggedIn && (
            <div className="hidden min-w-0 flex-1 justify-center px-3 lg:flex">
              <DesktopNavLinks />
            </div>
          )}

          {/* Desktop actions */}
          <div className="hidden shrink-0 items-center gap-2 md:flex">
            <ThemeButton />

            {loggedIn ? (
              <>
                <DesktopProfileMenu />

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50/70 px-3.5 text-xs font-bold text-rose-600 transition-all duration-200 hover:border-rose-300 hover:bg-rose-100 active:scale-[0.97] disabled:opacity-60 dark:border-rose-500/15 dark:bg-rose-500/[0.06] dark:text-rose-400 dark:hover:bg-rose-500/15"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>{loggingOut ? "Signing out..." : "Logout"}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                >
                  Log in
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="group inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-4 text-sm font-bold text-white shadow-lg shadow-zinc-950/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-600 hover:shadow-blue-600/20 active:translate-y-0 dark:bg-white dark:text-zinc-950 dark:hover:bg-blue-400"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </>
            )}
          </div>

          {/* Mobile and tablet controls */}
          <div className="flex shrink-0 items-center gap-2 md:hidden">
            <ThemeButton compact />

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 active:scale-95 ${
                mobileMenuOpen
                  ? "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-400/30 dark:bg-blue-500/10 dark:text-blue-300"
                  : "border-zinc-200/80 bg-white/80 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={mobileMenuOpen ? "close" : "menu"}
                  initial={{ opacity: 0, rotate: -60, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 60, scale: 0.7 }}
                  transition={{ duration: 0.14 }}
                >
                  {mobileMenuOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Mobile navigation panel */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              id="mobile-navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-zinc-200/70 bg-white/95 backdrop-blur-2xl dark:border-white/[0.07] dark:bg-zinc-950/95 md:hidden"
            >
              <div className="mx-auto max-h-[calc(100dvh-76px)] max-w-[1440px] overflow-y-auto px-4 pb-6 pt-4 sm:px-6">
                {loggedIn ? (
                  <>
                    <div className="mb-3 flex items-center justify-between px-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                        Workspace
                      </p>
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Signed in
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {navLinks.map((link, index) => {
                        const active = isActive(link.path);
                        const Icon = link.icon;

                        return (
                          <motion.div
                            key={link.path}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              delay: index * 0.035,
                              duration: 0.2,
                            }}
                          >
                            <Link
                              to={link.path}
                              onClick={closeMenus}
                              aria-current={active ? "page" : undefined}
                              className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 transition-all duration-200 ${
                                active
                                  ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-300"
                                  : "border-transparent text-zinc-700 hover:border-zinc-200 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:border-white/[0.07] dark:hover:bg-white/[0.04]"
                              }`}
                            >
                              <span className="flex items-center gap-3">
                                <span
                                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                                    active
                                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                                      : "bg-zinc-100 text-zinc-500 dark:bg-white/[0.06] dark:text-zinc-400"
                                  }`}
                                >
                                  <Icon className="h-[18px] w-[18px]" />
                                </span>

                                <span>
                                  <span className="block text-sm font-bold">
                                    {link.label}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] text-zinc-500 dark:text-zinc-400">
                                    {link.path === "/viewtemplates"
                                      ? "Explore portfolio designs"
                                      : link.path === "/my-portfolios"
                                        ? "Manage your websites"
                                        : link.path === "/career-tools"
                                          ? "Tools for your next opportunity"
                                          : "Review your resume"}
                                  </span>
                                </span>
                              </span>

                              {active && (
                                <span className="h-2 w-2 rounded-full bg-blue-500" />
                              )}
                            </Link>
                          </motion.div>
                        );
                      })}
                    </div>

                    <div className="my-5 border-t border-zinc-200 dark:border-white/[0.08]" />

                    <p className="mb-3 px-1 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                      Account
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleNavigate("/profile")}
                        className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-bold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-white/10 dark:bg-white/[0.035] dark:text-zinc-200 dark:hover:bg-white/[0.07]"
                      >
                        <UserRound className="h-4 w-4 text-zinc-400" />
                        My Profile
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNavigate("/profile/edit")}
                        className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-bold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-white/10 dark:bg-white/[0.035] dark:text-zinc-200 dark:hover:bg-white/[0.07]"
                      >
                        <Settings className="h-4 w-4 text-zinc-400" />
                        Settings
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50 text-sm font-bold text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-60 dark:border-rose-500/15 dark:bg-rose-500/[0.07] dark:text-rose-400 dark:hover:bg-rose-500/15"
                    >
                      <LogOut className="h-4 w-4" />
                      {loggingOut ? "Signing out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  <div className="space-y-4 py-2">
                    <div className="rounded-2xl border border-blue-200/70 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 dark:border-blue-400/15 dark:from-blue-950/40 dark:to-indigo-950/30">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20">
                        <PanelTop className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-zinc-950 dark:text-white">
                        Build your next-level portfolio.
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                        Turn your skills and projects into a website worth sharing.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleNavigate("/login")}
                      className="flex min-h-12 w-full items-center justify-center rounded-xl border border-zinc-200 bg-white text-sm font-bold text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.08]"
                    >
                      Log in
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavigate("/register")}
                      className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:shadow-xl hover:shadow-blue-600/25 active:scale-[0.99]"
                    >
                      Get Started
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                )}

                <div className="mt-5 flex items-center justify-center gap-2 text-[10px] font-medium text-zinc-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Designed for your next big opportunity</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
};

export default Navbar;
