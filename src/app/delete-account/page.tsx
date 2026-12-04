
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Delete Account | The Quick Point",
  description:
    "Request deletion of your The Quick Point account using your registered mobile number.",
};

const SUPPORT_EMAIL = "YOUR_SUPPORT_EMAIL";

export default function DeleteAccountPage() {
  return (
    <main className="min-h-screen bg-[#faf8f3] px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-xl">

        {/* Logo */}
        <div className="mb-12 text-center">
          <Link href="/" className="text-2xl font-bold tracking-tight text-[#960303]">
The Quick Point          </Link>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-[#e9e3d9] bg-white p-7 shadow-sm sm:p-10">

          <div className="mb-8">
            

            <h1 className="text-3xl font-semibold tracking-tight text-[#242424]">
              Delete account
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              We're sorry to see you go. Enter your registered mobile
              number to request permanent deletion of your account.
            </p>
          </div>

          {/* Form */}
          <form
            // action={`mailto:${SUPPORT_EMAIL}`}
            method="GET"
            className="space-y-5"
          >
            <input
              type="hidden"
              name="subject"
              value="Account Deletion Request - The Quick Point"
            />

            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Name <span className="font-normal text-gray-400">(Optional)</span>
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Your name"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#960303]"
              />
            </div>

            <div>
              <label
                htmlFor="mobile"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Registered mobile number <span className="text-[#960303]">*</span>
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
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#960303]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#960303] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#790202] active:scale-[0.99]"
            >
              Submit deletion request
            </button>
          </form>

          {/* Information */}
          <div className="mt-8 border-t border-gray-100 pt-7">
            <h2 className="text-sm font-semibold text-gray-900">
              What happens next?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Our team will verify your registered mobile number and
              process your request within 7–30 days.
            </p>
          </div>

          <div className="mt-6 rounded-xl bg-[#faf8f3] p-4">
            <h3 className="text-sm font-semibold text-gray-800">
              Data deletion & retention
            </h3>
            <p className="mt-2 text-xs leading-5 text-gray-500">
              Your profile, saved personal information, preferences
              and addresses will be deleted or anonymized where eligible.
              Transaction, invoice and payment records may be retained
              where legally required.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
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
            © {new Date().getFullYear()} The Quick Point
          </p>
        </div>
      </div>
    </main>
  );
}
