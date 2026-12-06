// Trang xác thực: bố trí chung cho form đăng nhập và đăng ký.
import { Link, useLocation, useNavigate } from "react-router";
import { NavigationBar } from "../components/navigation/index.js";
import { LoginForm, SignupForm } from "../features/auth/index.js";
import { ROUTES } from "../constants/routes.js";

function AuthPage({ onLogin }) {
  const location = useLocation();
  const isSignUp = location.pathname === ROUTES.SIGNUP;
  const navigate = useNavigate();

  // Chọn nơi đến sau đăng nhập: quay lại menu nếu được yêu cầu, nếu không theo role.
  // Báo cho App biết người dùng đã đăng nhập, rồi chuyển đúng trang.
  function handleLogin(user) {
    onLogin(user);
    const destination =
      location.state?.redirectTo === ROUTES.MENU
        ? ROUTES.MENU
        : user.role === "staff" || user.role === "manager"
          ? ROUTES.STAFF
          : ROUTES.ACCOUNT;
    navigate(destination, { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#f7f3ec] font-sans text-[#1c1a17] antialiased">
      <NavigationBar />
      <main className="min-h-[calc(100vh-76px)] px-6 pb-10 sm:px-10">
        <Link
          className="inline-block text-xs text-[#776f67] hover:text-[#c8542c]"
          to={ROUTES.HOME}
        >
          ← Back to Home
        </Link>
        <section className="mx-auto mt-[72px] w-full max-w-[380px] rounded-lg border border-[#e5ddd4] bg-white px-6 py-8 shadow-[0_8px_24px_rgba(37,28,20,0.12)] sm:mt-[100px] sm:px-9">
          <h1 className="text-center font-serif text-[32px] font-normal">
            {isSignUp ? "Join Mộc" : "Welcome Back"}
          </h1>
          <p className="mt-1 text-center text-xs text-[#a59d95]">
            {isSignUp
              ? "Create an account to explore more."
              : "Sign in to access your account."}
          </p>

          {!isSignUp && (
            <div className="mt-4 rounded bg-[#f7f3ec] p-3 text-[10px] leading-5 text-[#6e6961]">
              <p>Demo customer: customer1@moc.test / customer123</p>
              <p>Demo staff: staff1@moc.test / staff123</p>
              <p>Demo manager: manager1@moc.test / manager123</p>
            </div>
          )}

          {isSignUp ? (
            <SignupForm onLogin={handleLogin} />
          ) : (
            <LoginForm onLogin={handleLogin} />
          )}

          <p className="mt-6 text-center text-xs text-[#817970]">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              className="cursor-pointer border-0 border-b border-[#817970] bg-transparent p-0 text-inherit hover:text-[#c8542c]"
              onClick={() =>
                navigate(isSignUp ? ROUTES.LOGIN : ROUTES.SIGNUP, {
                  state: location.state,
                })
              }
              type="button"
            >
              {isSignUp ? "Sign in" : "Sign up"}
            </button>
          </p>
        </section>
      </main>
    </div>
  );
}

export default AuthPage;
