
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Delete Account | TheQuickPoint",
  description:
    "Request deletion of your TheQuickPoint account using your registered mobile number.",
};

const SUPPORT_EMAIL = "YOUR_SUPPORT_EMAIL";

export default function DeleteAccountPage() {
  return (
    <main className="min-h-screen bg-[#faf8f3] px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-xl">

        {/* Logo */}
        <div className="mb-12 text-center">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-[#960303]"
          >
            TheQuickPoint
          </Link>
        </div>

        {/* Main Card */}
        <div className="rounded-3xl border border-[#e9e3d9] bg-white p-7 shadow-sm sm:p-10">

          {/* Heading */}
          <div className="mb-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f9eded] text-[#960303]">
              <svg
                width="23"
                height="23"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="m19 6-1 14H6L5 6" />
                <path d="M10 11v5M14 11v5" />
              </svg>
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-[#242424]">
              Delete account
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              We're sorry to see you go. Enter your registered
              mobile number to request deletion of your
              TheQuickPoint account.
            </p>
          </div>

          {/* Deletion Form */}
          <form
            action={`mailto:${SUPPORT_EMAIL}`}
            method="GET"
            className="space-y-5"
          >
            <input
              type="hidden"
              name="subject"
              value="Account Deletion Request - TheQuickPoint"
            />

            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Name{" "}
                <span className="font-normal text-gray-400">
                  (Optional)
                </span>
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Your name"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#960303]"
              />
            </div>

            <div>
              <label
                htmlFor="mobile"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Registered mobile number{" "}
                <span className="text-[#960303]">*</span>
              </label>

              <input
                id="mobile"
                name="mobile_number"
                type="tel"
                required
                pattern="[0-9]{10}"
                minLength={10}
                maxLength={10}
                inputMode="numeric"
                placeholder="10-digit mobile number"
                title="Enter a valid 10-digit mobile number"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#960303]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#960303] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#790202] active:scale-[0.99]"
            >
              Submit deletion request
            </button>
          </form>

          {/* Processing Information */}
          <div className="mt-8 border-t border-gray-100 pt-7">
            <h2 className="text-sm font-semibold text-gray-900">
              What happens next?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Our team will verify your registered mobile number
              and process your request within 7–30 days.
            </p>
          </div>

          {/* Data Information */}
          <div className="mt-6 rounded-xl bg-[#faf8f3] p-4">
            <h3 className="text-sm font-semibold text-gray-800">
              Data deletion & retention
            </h3>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Your profile, saved personal information, preferences
              and addresses will be deleted or anonymized where
              eligible. Transaction, invoice and payment records
              may be retained where legally required.
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Need help?{" "}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="font-medium text-[#960303] hover:underline"
            >
              Contact support
            </a>
          </p>

          <p className="mt-4 text-xs text-gray-400">
            © 2026 TheQuickPoint. All rights reserved.
          </p>
        </footer>

      </div>
    </main>
  );
}
