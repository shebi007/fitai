import Navbar from "../components/Navbar";
import { useAuthStore } from "../store/authStore";

const FEATURES = [
  { label: "BMI + Calorie Calculator", free: true, premium: true },
  { label: "Basic Workout Plans", free: true, premium: true },
  { label: "Basic Meal Plans (Halal)", free: true, premium: true },
  { label: "Weight Log & Tracker", free: true, premium: true },
  { label: "Workout History", free: "7 days", premium: "Unlimited" },
  { label: "Progress Photos", free: "5 photos", premium: "Unlimited" },
  { label: "AI Coach Chat", free: false, premium: true },
  { label: "Advanced Analytics", free: false, premium: true },
  { label: "Custom Meal Plans", free: false, premium: true },
  { label: "Video Workouts", free: false, premium: true },
  { label: "Offline Mode", free: false, premium: true },
  { label: "Ads", free: true, premium: false },
  { label: "Priority Support", free: false, premium: true },
];

const CheckIcon = () => (
  <svg className="h-5 w-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
  </svg>
);

const XIcon = () => (
  <svg className="h-5 w-5 text-dash-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const FeatureValue = ({ val }: { val: boolean | string }) => {
  if (val === true) return <CheckIcon />;
  if (val === false) return <XIcon />;
  return <span className="text-sm font-semibold text-neon">{val}</span>;
};

const Subscription = (): JSX.Element => {
  const user = useAuthStore(s => s.user);
  const isPremium = user?.planType === "PREMIUM";

  return (
    <div className="min-h-screen bg-dash-bg text-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">

        {/* Header */}
        <div className="mb-10 text-center">
          <span className="inline-block rounded-full border border-neon/30 bg-neon/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-neon">
            Pricing
          </span>
          <h1 className="mt-4 text-4xl font-extrabold text-white">
            Invest in Your Transformation
          </h1>
          <p className="mt-3 max-w-xl mx-auto text-sm leading-relaxed text-slate-400">
            Start free. Upgrade when you're ready for AI coaching, advanced analytics, and unlimited access.
          </p>
        </div>

        {/* Plan cards */}
        <div className="mb-10 grid gap-6 lg:grid-cols-3">
          {/* Free */}
          <div className="rounded-2xl border border-dash-border bg-dash-card p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-dash-muted">Free Forever</p>
            <p className="mt-3 text-4xl font-extrabold text-white">$0</p>
            <p className="text-xs text-dash-muted">No credit card required</p>
            <div className="my-5 border-t border-dash-border" />
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> BMI & Calorie Calculator</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> Basic Workout Plans</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> Basic Meal Plans</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> Weight Log (7 days)</li>
              <li className="flex items-center gap-2 text-dash-muted"><XIcon /> AI Coach Chat</li>
              <li className="flex items-center gap-2 text-dash-muted"><XIcon /> Advanced Analytics</li>
            </ul>
            <div className="mt-6">
              {isPremium ? (
                <div className="rounded-lg bg-dash-border/50 py-3 text-center text-sm text-dash-muted">Your current plan</div>
              ) : (
                <div className="rounded-lg bg-dash-border/50 py-3 text-center text-sm font-bold text-white border border-dash-border">
                  ✓ Active Plan
                </div>
              )}
            </div>
          </div>

          {/* Premium Monthly — highlighted */}
          <div className="relative rounded-2xl border-2 border-neon bg-gradient-to-b from-neon/5 to-dash-card p-6">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-neon px-4 py-1 text-[10px] font-extrabold uppercase tracking-widest text-dash-bg">
              Most Popular
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-neon">Premium Monthly</p>
            <p className="mt-3 text-4xl font-extrabold text-white">$9.99</p>
            <p className="text-xs text-dash-muted">per month, cancel anytime</p>
            <div className="my-5 border-t border-neon/20" />
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> Everything in Free</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> AI Coach Chat</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> Advanced Analytics</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> Custom Meal Plans</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> Unlimited History</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> No Ads</li>
            </ul>
            <div className="mt-6">
              <button
                type="button"
                className="w-full rounded-xl bg-neon py-3 text-sm font-bold text-dash-bg transition hover:opacity-90"
                onClick={() => alert("Payment integration coming soon! (Stripe + JazzCash)")}
              >
                {isPremium ? "✓ Current Plan" : "Upgrade Now →"}
              </button>
            </div>
          </div>

          {/* Annual */}
          <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-b from-amber-400/5 to-dash-card p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-400">Annual Plan</p>
              <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-400">Save 33%</span>
            </div>
            <p className="mt-3 text-4xl font-extrabold text-white">$79.99</p>
            <p className="text-xs text-dash-muted">per year · $6.67/month</p>
            <div className="my-5 border-t border-amber-400/20" />
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> Everything in Premium</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> Priority Support</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> 2 months free</li>
              <li className="flex items-center gap-2 text-slate-300"><CheckIcon /> Early access features</li>
            </ul>
            <div className="mt-6">
              <button
                type="button"
                className="w-full rounded-xl border border-amber-400/50 bg-amber-400/10 py-3 text-sm font-bold text-amber-400 transition hover:bg-amber-400/20"
                onClick={() => alert("Payment integration coming soon! (Stripe + JazzCash)")}
              >
                Get Annual Plan →
              </button>
            </div>
          </div>
        </div>

        {/* Feature comparison table */}
        <div className="mb-8 rounded-2xl border border-dash-border bg-dash-card overflow-hidden">
          <div className="grid grid-cols-3 border-b border-dash-border bg-dash-surface px-6 py-4">
            <span className="text-xs font-bold uppercase tracking-widest text-dash-muted">Feature</span>
            <span className="text-center text-xs font-bold uppercase tracking-widest text-slate-400">Free</span>
            <span className="text-center text-xs font-bold uppercase tracking-widest text-neon">Premium</span>
          </div>
          {FEATURES.map((f, i) => (
            <div key={f.label} className={`grid grid-cols-3 items-center px-6 py-3.5 ${i < FEATURES.length - 1 ? "border-b border-dash-border/50" : ""}`}>
              <span className="text-sm text-slate-300">{f.label}</span>
              <div className="flex justify-center"><FeatureValue val={f.free} /></div>
              <div className="flex justify-center"><FeatureValue val={f.premium} /></div>
            </div>
          ))}
        </div>

        {/* Payment methods note */}
        <div className="rounded-xl border border-dash-border bg-dash-card p-5 text-center">
          <p className="text-sm text-slate-400">
            💳 We accept <strong className="text-white">Stripe</strong> (international cards), <strong className="text-white">JazzCash</strong>, and <strong className="text-white">Easypaisa</strong> for Pakistani users.
          </p>
          <p className="mt-2 text-xs text-dash-muted">Payment integration is in progress. Join the waitlist for early access.</p>
        </div>
      </main>
    </div>
  );
};

export default Subscription;
