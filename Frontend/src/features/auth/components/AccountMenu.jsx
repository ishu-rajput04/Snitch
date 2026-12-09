import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useAuth } from "../hooks/useAuth";

const AccountMenu = () => {
  const user = useSelector((state) => state.auth.user);
  const { handleLogout } = useAuth();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // "profile" | "orders" | null
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setActiveModal(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const onLogoutClick = () => {
    handleLogout();
    setIsOpen(false);
    navigate("/login");
  };

  return (
    <>
      <div
        ref={containerRef}
        className="relative"
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Account menu"
          aria-expanded={isOpen}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
            isOpen
              ? "bg-surface-container-low text-primary"
              : "text-on-surface hover:bg-surface-container-low hover:text-primary"
          }`}
        >
          <span className="material-symbols-outlined text-[20px]">person</span>
        </button>

        {isOpen && (
          <div className="absolute right-0 top-full pt-2 z-50 w-60">
            <div className="bg-surface-container-lowest border border-outline-variant/70 shadow-xl py-2">
              {/* Header */}
              <div className="px-4 py-2.5 border-b border-outline-variant/40">
                {user ? (
                  <>
                    <p className="font-headline text-sm text-on-surface truncate">
                      {user.fullname || "Atelier Member"}
                    </p>
                    <p className="font-body text-[11px] text-on-surface-variant truncate">
                      {user.email}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-headline text-sm text-on-surface">
                      Guest Account
                    </p>
                    <p className="font-body text-[11px] text-on-surface-variant">
                      Sign in to manage orders
                    </p>
                  </>
                )}
              </div>

              {/* Menu Items: Profile, Orders, Logout */}
              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setActiveModal("profile");
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left font-body text-xs text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    account_circle
                  </span>
                  <span>Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setActiveModal("orders");
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left font-body text-xs text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    receipt_long
                  </span>
                  <span>Orders</span>
                </button>

                {user?.role === "seller" && (
                  <Link
                    to="/seller/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 font-body text-xs text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      storefront
                    </span>
                    <span>Seller Studio</span>
                  </Link>
                )}
              </div>

              <div className="border-t border-outline-variant/40 pt-1">
                {user ? (
                  <button
                    type="button"
                    onClick={onLogoutClick}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-left font-body text-xs text-error hover:bg-error-container/30 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      logout
                    </span>
                    <span>Logout</span>
                  </button>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 font-body text-xs font-medium text-primary hover:bg-surface-container-low transition-colors"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      login
                    </span>
                    <span>Sign In</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Profile / Orders Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1614]/60 backdrop-blur-sm p-4"
          onClick={() => setActiveModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md bg-surface border border-outline-variant p-6 sm:p-7 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-outline-variant/50 pb-4">
              <div>
                <p className="font-body text-[10px] font-medium uppercase tracking-[0.22em] text-primary">
                  SNITCH // Account
                </p>
                <h3 className="font-headline text-2xl text-on-surface mt-0.5">
                  {activeModal === "profile" ? "Your Profile" : "Your Orders"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant text-on-surface hover:border-primary hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">
                  close
                </span>
              </button>
            </div>

            {activeModal === "profile" ? (
              user ? (
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between py-2 border-b border-outline-variant/30">
                    <span className="text-on-surface-variant uppercase tracking-[0.16em]">
                      Name
                    </span>
                    <span className="font-medium text-on-surface">
                      {user.fullname || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-outline-variant/30">
                    <span className="text-on-surface-variant uppercase tracking-[0.16em]">
                      Email
                    </span>
                    <span className="font-medium text-on-surface">
                      {user.email || "—"}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-outline-variant/30">
                    <span className="text-on-surface-variant uppercase tracking-[0.16em]">
                      Role
                    </span>
                    <span className="font-medium uppercase text-primary">
                      {user.role || "buyer"}
                    </span>
                  </div>
                  <div className="pt-3 flex gap-3">
                    {user.role === "seller" && (
                      <Link
                        to="/seller/dashboard"
                        onClick={() => setActiveModal(null)}
                        className="flex-1 text-center border border-outline-variant hover:border-on-surface py-2.5 font-body text-[11px] uppercase tracking-[0.18em] text-on-surface"
                      >
                        Seller Studio
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        onLogoutClick();
                      }}
                      className="flex-1 bg-on-surface hover:bg-primary text-surface py-2.5 font-body text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-center py-2">
                  <p className="font-body text-xs text-on-surface-variant">
                    Sign in to view your saved profile details and preferences.
                  </p>
                  <div className="flex gap-3">
                    <Link
                      to="/login"
                      onClick={() => setActiveModal(null)}
                      className="flex-1 bg-on-surface hover:bg-primary text-surface py-2.5 font-body text-[11px] uppercase tracking-[0.18em] transition-colors text-center"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setActiveModal(null)}
                      className="flex-1 border border-outline-variant hover:border-on-surface py-2.5 font-body text-[11px] uppercase tracking-[0.18em] text-on-surface text-center"
                    >
                      Register
                    </Link>
                  </div>
                </div>
              )
            ) : (
              <div className="space-y-4 text-center py-4">
                <span className="material-symbols-outlined text-4xl text-outline/60">
                  receipt_long
                </span>
                <p className="font-headline text-lg text-on-surface">
                  No placed orders yet
                </p>
                <p className="font-body text-xs text-on-surface-variant">
                  {user
                    ? "Your completed atelier orders will appear here."
                    : "Sign in to view your order history."}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="bg-on-surface hover:bg-primary text-surface px-6 py-2.5 font-body text-[11px] uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default AccountMenu;
