import PublicNav from "@/components/public/PublicNav";
import PublicFooter from "@/components/public/PublicFooter";
import WhatsAppButton from "@/components/public/WhatsAppButton";
import { CheckCircle, Award, Users, Globe } from "lucide-react";

export const metadata = { title: "About Us | AKEMO'S INVESTMENT" };

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
      <PublicNav />

      {/* Hero */}
      <section className="bg-[#0f2557] pt-28 pb-16 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">About Us</h1>
          <p className="text-blue-200 max-w-xl">
            AKEMO&apos;S INVESTMENT is a leading clearing and forwarding company based in Dar es Salaam, Tanzania.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#0f2557] mb-4">Our Story</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                AKEMO&apos;S INVESTMENT was founded with a clear mission: to simplify the complex world of customs clearing and freight forwarding for businesses in Tanzania. With over a decade of experience, we have helped hundreds of importers and exporters move their cargo smoothly through Tanzanian ports.
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Our team of licensed clearing agents, logistics experts, and administrative professionals work together to ensure every shipment is processed efficiently, compliantly, and on time.
              </p>

              <h3 className="font-display text-xl font-bold text-[#0f2557] mb-3">Our Mission</h3>
              <p className="text-gray-600 leading-relaxed">
                To provide fast, transparent, and fully compliant clearing and forwarding services that empower Tanzanian businesses to thrive in international trade.
              </p>
            </div>

            <div className="space-y-4">
              {[
                [Award, "TRA Licensed Customs Agent", "Fully licensed by the Tanzania Revenue Authority to handle all types of customs clearance."],
                [CheckCircle, "TICTS & Dodoma ICD Partner", "Accredited to operate at major ports and inland container depots across Tanzania."],
                [Users, "Experienced Team", "Over 15 dedicated staff with specializations in customs law, logistics, and client relations."],
                [Globe, "International Network", "Connected with freight partners across Asia, Europe, and the Middle East."],
              ].map(([Icon, title, desc]) => (
                <div key={title} className="flex gap-4 p-4 bg-blue-50 rounded-xl">
                  <Icon className="w-8 h-8 text-blue-700 shrink-0" />
                  <div>
                    <div className="font-semibold text-[#0f2557] mb-1">{title}</div>
                    <div className="text-gray-500 text-sm">{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <WhatsAppButton />
      <PublicFooter />
    </div>
  );
}
