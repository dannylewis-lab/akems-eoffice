import Link from "next/link";
import PublicNav from "@/components/public/PublicNav";
import PublicFooter from "@/components/public/PublicFooter";
import WhatsAppButton from "@/components/public/WhatsAppButton";
import {
  Ship, Truck, Warehouse, MessageCircle,
  CheckCircle, ArrowRight, Shield, Clock, Globe, Star
} from "lucide-react";

export default function HomePage() {
  const services = [
    { icon: Ship, title: "Customs Clearing", desc: "Efficient customs clearance for all types of cargo through Tanzanian ports and borders." },
    { icon: Globe, title: "Freight Forwarding", desc: "International freight forwarding by sea, air, and land to any destination worldwide." },
    { icon: Truck, title: "Transportation", desc: "Reliable inland transportation from port to your warehouse or final destination." },
    { icon: Warehouse, title: "Warehousing", desc: "Secure bonded warehousing facilities with 24/7 security and inventory management." },
  ];

  return (
    <div className="min-h-screen bg-white">
      <PublicNav />

      {/* Hero */}
      <section className="relative bg-[#0f2557] text-white overflow-hidden min-h-screen flex items-center">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{backgroundImage: 'radial-gradient(circle at 25px 25px, rgba(255,255,255,0.15) 2px, transparent 0), radial-gradient(circle at 75px 75px, rgba(255,255,255,0.1) 2px, transparent 0)', backgroundSize: '100px 100px'}} />
        </div>
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-900/50 to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-400/20 border border-amber-400/30 rounded-full text-amber-300 text-xs font-medium tracking-widest uppercase mb-6">
              <Star className="w-3 h-3" />
              Tanzania&apos;s Trusted Clearing Agent
            </div>
            <h1 className="font-display text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Clearing &amp; Forwarding
              <span className="block text-amber-400">Made Simple</span>
            </h1>
            <p className="text-blue-200 text-lg mb-10 leading-relaxed">
              AKEMO&apos;S INVESTMENT handles all your customs clearing, freight forwarding, and logistics needs across Tanzania — fast, compliant, and reliable.
            </p>
            <div className="flex flex-wrap gap-4">
              <a
                href="https://wa.me/255778453834"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Us
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 bg-amber-400 text-[#0f2557] font-semibold rounded-lg hover:bg-amber-300 transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" className="w-full" preserveAspectRatio="none">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* Services */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-[#0f2557] mb-3">Our Services</h2>
            <p className="text-gray-500 max-w-xl mx-auto">End-to-end logistics solutions tailored for Tanzanian businesses and international trade.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-100 group">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#0f2557] transition-colors">
                  <Icon className="w-6 h-6 text-blue-700 group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-display font-semibold text-[#0f2557] mb-2">{title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/services" className="inline-flex items-center gap-2 text-blue-700 font-medium hover:gap-3 transition-all">
              View All Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-[#0f2557] mb-6">
                Why Choose AKEMO&apos;S?
              </h2>
              <ul className="space-y-4">
                {[
                  ["Licensed & Certified", "Fully licensed by TRA and all relevant Tanzanian authorities."],
                  ["Fast Processing", "Quick turnaround on customs clearance and documentation."],
                  ["Real-time Tracking", "Track your cargo status at any time through our online portal."],
                  ["Expert Team", "Experienced staff with deep knowledge of Tanzanian regulations."],
                ].map(([title, desc]) => (
                  <li key={title} className="flex gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-[#0f2557]">{title}</div>
                      <div className="text-gray-500 text-sm">{desc}</div>
                    </div>
                  </li>
                ))}
              </ul>
              <Link href="/about" className="inline-flex items-center gap-2 mt-8 text-blue-700 font-medium">
                Learn More About Us <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="bg-gradient-to-br from-[#0f2557] to-blue-800 rounded-2xl p-8 text-white">
              <Shield className="w-12 h-12 text-amber-400 mb-4" />
              <h3 className="font-display text-2xl font-bold mb-3">Fully Compliant</h3>
              <p className="text-blue-200 leading-relaxed mb-6">
                We operate in full compliance with TRA, TBS, TFDA, and all port authority requirements, ensuring your cargo clears without delays or fines.
              </p>
              <div className="flex gap-3">
                <Clock className="w-5 h-5 text-amber-400 shrink-0" />
                <div className="text-sm text-blue-200">Available Monday–Saturday, 8AM–6PM EAT</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WhatsAppButton />
      <PublicFooter />
    </div>
  );
}
