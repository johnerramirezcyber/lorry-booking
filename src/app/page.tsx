import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col">
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="max-w-2xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
              Book Lorries in Minutes
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-blue-100 leading-relaxed">
              The fastest way to hire a lorry for your transport needs. Choose
              from our fleet, pick your time, and get moving.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Link
                href="/book"
                className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-white text-blue-700 font-semibold text-lg hover:bg-blue-50 transition-colors"
              >
                Book a Lorry Now
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center px-8 py-4 rounded-xl border-2 border-white/30 text-white font-semibold text-lg hover:bg-white/10 transition-colors"
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-zinc-900">
            How It Works
          </h2>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Choose a Vehicle",
                desc: "Browse our selection of lorries and pick the one that suits your needs.",
              },
              {
                step: "2",
                title: "Pick Your Time",
                desc: "Select your start and end times. Our calendar shows real-time availability.",
              },
              {
                step: "3",
                title: "Pay & Drive",
                desc: "Secure online payment via Stripe. Show up and drive away.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xl font-bold">
                  {item.step}
                </div>
                <h3 className="mt-5 text-xl font-semibold text-zinc-900">{item.title}</h3>
                <p className="mt-3 text-zinc-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-zinc-900">
            Ready to Get Moving?
          </h2>
          <p className="mt-4 text-lg text-zinc-600 max-w-xl mx-auto">
            Sign up today and book your first lorry in minutes.
          </p>
          <div className="mt-8">
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-blue-600 text-white font-semibold text-lg hover:bg-blue-700 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
