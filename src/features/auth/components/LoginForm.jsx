// Form đăng nhập: gửi email và mật khẩu đến authService.
import { useState } from "react";
import { login } from "../services/authService.js";

export function LoginForm({ onLogin }) {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  let submitButtonLabel = "SIGN IN";
  if (isSubmitting) {
    submitButtonLabel = "SIGNING IN...";
  }

  // Đọc email/mật khẩu, gọi service và chuyển kết quả đăng nhập lên component cha.
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));

    try {
      const user = await login(email, password);
      if (!user) {
        setMessage("The email or password is incorrect.");
        return;
      }

      onLogin(user);
    } catch (error) {
      console.error("Login failed:", error);
      setMessage("Could not sign in. Please check the API connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="mt-7 grid gap-2" onSubmit={handleSubmit}>
      <label className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#4f4943]" htmlFor="login-email">
        Email Address
      </label>
      <input
        autoComplete="email"
        className="w-full rounded border border-[#e5ddd4] bg-[#fbf8f3] px-3 py-3 text-sm outline-none focus:border-[#c8542c]"
        id="login-email"
        name="email"
        placeholder="you@example.com"
        required
        type="email"
      />

      <label className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#4f4943]" htmlFor="login-password">
        Password
      </label>
      <input
        autoComplete="current-password"
        className="w-full rounded border border-[#e5ddd4] bg-[#fbf8f3] px-3 py-3 text-sm outline-none focus:border-[#c8542c]"
        id="login-password"
        name="password"
        placeholder="••••••••"
        required
        type="password"
      />

      <button className="mt-3 cursor-pointer rounded bg-[#c8542c] px-4 py-3 text-xs font-semibold tracking-[0.08em] text-white hover:bg-[#a8431f] disabled:cursor-wait disabled:opacity-60" disabled={isSubmitting} type="submit">
        {submitButtonLabel}
      </button>
      <p className="min-h-[18px] text-center text-xs text-[#a43e2d]" role="status">
        {message}
      </p>
    </form>
  );
}
