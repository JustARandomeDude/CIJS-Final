// Hiển thị thanh điều hướng chính và dẫn tới trang tài khoản theo role.
import { Link, useLocation } from "react-router";
import { ROUTES } from "../../constants/routes.js";
import { useAuth } from "../../features/auth/index.js";

export function NavigationBar() {
  const { user } = useAuth();
  const location = useLocation();
  const currentPath = location.pathname;
  const isSignUpPage = currentPath === ROUTES.SIGNUP;
  const isLoginPage = currentPath === ROUTES.LOGIN;
  let authButtonLabel;
  if (isSignUpPage) {
    authButtonLabel = "SIGN IN";
  } else if (isLoginPage) {
    authButtonLabel = "SIGN UP";
  } else {
    authButtonLabel = "SIGN IN";
  }

  // Staff và manager vào dashboard nhân viên; khách hàng vào trang tài khoản cá nhân.
  let accountRoute = ROUTES.ACCOUNT;
  if (user?.role === "staff" || user?.role === "manager") {
    accountRoute = ROUTES.STAFF;
  }

  let authButtonRoute = ROUTES.LOGIN;
  if (isLoginPage) {
    authButtonRoute = ROUTES.SIGNUP;
  }

  let accountIconRoute = ROUTES.LOGIN;
  if (user) {
    accountIconRoute = accountRoute;
  }

  return (
    <header className="relative z-10 flex h-[76px] items-center justify-between border-b border-[#C04C28] bg-[#2A1F1A] px-4 text-white sm:px-10">
      <Link
        className="font-serif text-[26px] font-bold tracking-wide"
        to={ROUTES.HOME}
      >
        MỘC
      </Link>

      <nav
        aria-label="Main navigation"
        className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-10 font-sans text-[13px] font-bold tracking-[0.12em] md:flex"
      >
        <Link to={`${ROUTES.HOME}#heritage`}>OUR STORY</Link>
        <Link to={ROUTES.MENU}>MENU</Link>
        <Link to={`${ROUTES.HOME}#visit`}>VISIT US</Link>
      </nav>

      <div className="flex items-center gap-3 sm:gap-4">
        {user ? (
          <Link
            className="max-w-[45vw] truncate font-sans text-[11px] font-bold tracking-[0.06em] hover:text-[#d45b35] sm:max-w-none sm:text-[12px] sm:tracking-[0.1em]"
            to={accountRoute}
          >
            {user.name}
          </Link>
        ) : (
          <Link
            className="whitespace-nowrap rounded-[4px] bg-[#C04C28] px-3 py-3 font-sans text-[10px] font-bold tracking-[0.06em] transition-colors hover:bg-[#d45b35] sm:px-6 sm:text-[12px] sm:tracking-[0.1em]"
            to={authButtonRoute}
            state={location.state}
          >
            {authButtonLabel}
          </Link>
        )}
        <Link
          aria-label="Account"
          className="hidden size-[38px] items-center justify-center rounded-full border border-white/20 text-white/80 md:flex"
          to={accountIconRoute}
        >
          <svg
            aria-hidden="true"
            className="size-4"
            fill="none"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="12" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M6.5 19c.5-3 2.4-4.5 5.5-4.5s5 1.5 5.5 4.5"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.5"
            />
          </svg>
        </Link>
      </div>
    </header>
  );
}
