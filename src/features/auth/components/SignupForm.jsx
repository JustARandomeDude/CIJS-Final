// Form đăng ký: tạo tài khoản khách hàng mới.
import { useState } from "react";
import { signup } from "../services/authService.js";

export function SignupForm({ onLogin }) {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  let submitButtonLabel = "CREATE ACCOUNT";
  if (isSubmitting) {
    submitButtonLabel = "CREATING ACCOUNT...";
  }

  // Lấy dữ liệu form, tạo tài khoản và báo kết quả lên component cha.
  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name"));
    const email = String(formData.get("email"));
    const password = String(formData.get("password"));

    try {
      const user = await signup(name, email, password);
      if (!user) {
        setMessage("An account with that name or email already exists.");
        return;
      }

      onLogin(user);
    } catch (error) {
      console.error("Sign up failed:", error);
      setMessage("Could not create your account. Please check the API connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="mt-7 grid gap-2" onSubmit={handleSubmit}>
      <label className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#4f4943]" htmlFor="signup-name">
        Full Name
      </label>
      <input
        autoComplete="name"
        className="w-full rounded border border-[#e5ddd4] bg-[#fbf8f3] px-3 py-3 text-sm outline-none focus:border-[#c8542c]"
        id="signup-name"
        name="name"
        placeholder="Nguyen Van A"
        required
        type="text"
      />

      <label className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#4f4943]" htmlFor="signup-email">
        Email Address
      </label>
      <input
        autoComplete="email"
        className="w-full rounded border border-[#e5ddd4] bg-[#fbf8f3] px-3 py-3 text-sm outline-none focus:border-[#c8542c]"
        id="signup-email"
        name="email"
        placeholder="you@example.com"
        required
        type="email"
      />

      <label className="mt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#4f4943]" htmlFor="signup-password">
        Password
      </label>
      <input
        autoComplete="new-password"
        className="w-full rounded border border-[#e5ddd4] bg-[#fbf8f3] px-3 py-3 text-sm outline-none focus:border-[#c8542c]"
        id="signup-password"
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
