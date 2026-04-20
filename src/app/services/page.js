import PublicNav from "@/components/public/PublicNav";
import PublicFooter from "@/components/public/PublicFooter";
import WhatsAppButton from "@/components/public/WhatsAppButton";
import { Ship, Globe, Truck, Warehouse, FileText, CheckCircle } from "lucide-react";

export const metadata = { title: "Services | AKEMO'S INVESTMENT" };

const services = [
  {
    icon: Ship,
    title: "Customs Clearing",
    desc: "We handle the entire customs clearance process on your behalf — from documentation preparation and lodgment to duty assessment, payment, and release of your goods.",
    features: ["TRA documentation & filing", "Duty & tax assessment", "Bill of Entry preparation", "Port release facilitation"],
  },
  {
    icon: Globe,
    title: "Freight Forwarding",
    desc: "We coordinate the movement of your cargo by sea, air, or road — from origin to destination — using our network of trusted international freight partners.",
    features: ["FCL & LCL shipments", "Air freight coordination", "Cross-border road freight", "Insurance arrangements"],
  },
  {
    icon: Truck,
    title: "Transportation",
    desc: "Reliable inland transport services from port or ICD to your warehouse or premises anywhere in Tanzania, with GPS-tracked vehicles and professional drivers.",
    features: ["Port to warehouse delivery", "Refrigerated transport", "Oversized cargo handling", "GPS tracking"],
  },
  {
    icon: Warehouse,
    title: "Warehousing",
    desc: "Secure bonded and general warehousing facilities near Dar es Salaam port, with 24/7 security, CCTV monitoring, and full inventory management.",
    features: ["Bonded warehousing", "24/7 security & CCTV", "Inventory management", "Loading & offloading"],
  },
  {
    icon: FileText,
    title: "TBS/Chemical Clearance",
    desc: "Specialized clearance services for controlled and chemical goods requiring TBS certification, chemical reports, and regulatory approval.",
    features: ["TBS certificate processing", "Chemical report filing", "TFDA coordination", "Compliance advisory"],
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-white">
      <PublicNav />

      <section className="bg-[#0f2557] pt-28 pb-16 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Our Services</h1>
          <p className="text-blue-200 max-w-xl">
            Comprehensive clearing and forwarding solutions for importers, exporters, and traders across Tanzania.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {services.map(({ icon: Icon, title, desc, features }) => (
            <div key={title} className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                  <Icon className="w-7 h-7 text-blue-700" />
                </div>
                <div className="flex-1">
                  <h2 className="font-display text-2xl font-bold text-[#0f2557] mb-3">{title}</h2>
                  <p className="text-gray-600 mb-4 leading-relaxed">{desc}</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <WhatsAppButton />
      <PublicFooter />
    </div>
  );
}
