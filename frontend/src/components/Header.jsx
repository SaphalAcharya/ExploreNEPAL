import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  ArrowUpRight,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "../data/AuthContext";
import logoMark from "../assets/explore-nepal-logo.svg";

const links = [
  { label: "Destinations", to: "/destinations" },
  { label: "Trek packages", to: "/packages" },
  { label: "Our story", to: "/about" },
];

export function Header({ wishlistCount }) {
  const [open, setOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const { user, logout } = useAuth();
  const closeMenu = () => setOpen(false);
  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logout();
      closeMenu();
    } catch (error) {
      setLogoutError(error.message);
    }
  };
  const accountLink = user?.is_staff
    ? {
        to: "/dashboard",
        label: "Dashboard",
        icon: <LayoutDashboard size={17} />,
      }
    : { to: "/my-bookings", label: "My trips", icon: <UserRound size={17} /> };
  return (
    <header className="sticky top-0 z-50 border-b border-ink/[0.07] bg-white/95 backdrop-blur-md">
<div className="flex w-full h-[68px] items-center justify-between px-8 sm:h-[76px] sm:px-12 lg:px-16">
          <Link
          to="/"
          onClick={closeMenu}
          className="group flex items-center gap-2.5"
        >
          <img
            src={logoMark}
            alt=""
            className="h-11 w-11 shrink-0 transition duration-200 group-hover:rotate-3 group-hover:scale-105"
          />
          <span className="leading-tight">
            <span className="block font-display text-[19px] font-semibold tracking-tight text-forest">
              explore nepal
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[.22em] text-moss">
              Find your higher ground
            </span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex xl:gap-9">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `nav-link ${isActive ? "nav-active" : ""}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-4 lg:flex xl:gap-5">
          <Link
            to="/packages"
            className="relative flex items-center gap-2 text-sm font-medium text-ink/75 transition hover:text-forest"
            aria-label="View trekking packages"
          >
            <Heart size={18} strokeWidth={1.7} />
            <span className="hidden lg:inline">Saved</span>
            {wishlistCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>
          {user ? (
            <>
              <Link
                to={accountLink.to}
                className="flex items-center gap-2 text-sm font-medium text-ink/70 hover:text-forest"
              >
                {accountLink.icon}
                {accountLink.label}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm font-medium text-ink/60 hover:text-forest"
              >
                <LogOut size={16} /> Sign out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="text-sm font-semibold text-forest hover:text-moss"
            >
              Sign in
            </Link>
          )}
          <Link to="/contact" className="button-dark !px-5 !py-3">
            Plan your trek <ArrowUpRight size={15} />
          </Link>
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <div className="absolute left-0 right-0 top-full border-t border-ink/10 bg-white px-5 pb-6 pt-3 shadow-xl lg:hidden">
          <nav className="flex flex-col">
            {links.map((link) => (
              <NavLink
                key={link.to}
                onClick={closeMenu}
                to={link.to}
                className={({ isActive }) =>
                  `border-b border-ink/[.07] py-4 text-[15px] font-medium ${isActive ? "text-forest" : "text-ink/70"}`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              to="/packages"
              onClick={closeMenu}
              className="flex items-center gap-2 border-b border-ink/[.07] py-4 text-[15px] font-medium text-ink/70"
            >
              <Heart size={17} /> Saved trips{" "}
              {wishlistCount > 0 && `(${wishlistCount})`}
            </Link>
            {user ? (
              <>
                <Link
                  to={accountLink.to}
                  onClick={closeMenu}
                  className="flex items-center gap-2 border-b border-ink/[.07] py-4 text-[15px] font-medium text-ink/70"
                >
                  {accountLink.icon}
                  {accountLink.label}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 border-b border-ink/[.07] py-4 text-left text-[15px] font-medium text-ink/70"
                >
                  <LogOut size={17} /> Sign out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="border-b border-ink/[.07] py-4 text-[15px] font-medium text-forest"
              >
                Sign in / Create account
              </Link>
            )}
            <Link
              to="/contact"
              onClick={closeMenu}
              className="button-dark mt-5 w-full"
            >
              Plan your trek <ArrowUpRight size={15} />
            </Link>
          </nav>
        </div>
      )}
      {logoutError && (
        <p
          role="alert"
          className="bg-red-50 px-5 py-2 text-center text-xs text-red-800"
        >
          {logoutError}
        </p>
      )}
    </header>
  );
}
