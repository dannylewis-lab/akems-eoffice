import PublicNav from "@/components/public/PublicNav";
import PublicFooter from "@/components/public/PublicFooter";
import WhatsAppButton from "@/components/public/WhatsAppButton";
import { Phone, Mail, MapPin, MessageCircle, Clock } from "lucide-react";

export const metadata = { title: "Contact | AKEMO'S INVESTMENT" };

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white">
      <PublicNav />

      <section className="bg-[#0f2557] pt-28 pb-16 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
          <p className="text-blue-200 max-w-xl">
            Get in touch with our team for quotes, enquiries, or assistance with your shipment.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <div className="flex gap-4 p-5 bg-blue-50 rounded-xl">
                <Phone className="w-6 h-6 text-blue-700 shrink-0" />
                <div>
                  <div className="font-semibold text-[#0f2557]">Phone</div>
                  <div className="text-gray-600">+255 778 453 834</div>
                </div>
              </div>
              <div className="flex gap-4 p-5 bg-blue-50 rounded-xl">
                <Mail className="w-6 h-6 text-blue-700 shrink-0" />
                <div>
                  <div className="font-semibold text-[#0f2557]">Email</div>
                  <div className="text-gray-600">info@akemsinvestment.co.tz</div>
                </div>
              </div>
              <div className="flex gap-4 p-5 bg-blue-50 rounded-xl">
                <MapPin className="w-6 h-6 text-blue-700 shrink-0" />
                <div>
                  <div className="font-semibold text-[#0f2557]">Location</div>
                  <div className="text-gray-600">Dar es Salaam, Tanzania</div>
                </div>
              </div>
              <div className="flex gap-4 p-5 bg-blue-50 rounded-xl">
                <Clock className="w-6 h-6 text-blue-700 shrink-0" />
                <div>
                  <div className="font-semibold text-[#0f2557]">Working Hours</div>
                  <div className="text-gray-600">Monday – Saturday, 8:00 AM – 6:00 PM EAT</div>
                </div>
              </div>

              <a
                href="https://wa.me/255778453834"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-6 py-4 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors font-semibold"
              >
                <MessageCircle className="w-5 h-5" />
                Chat on WhatsApp
              </a>
            </div>

            {/* Map embed placeholder */}
            <div className="bg-gray-200 rounded-2xl overflow-hidden h-96">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d253682.36556738776!2d39.1522!3d-6.7924!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x185c4b00d7e55555%3A0x5fa6db014ad76a0b!2sDar%20es%20Salaam%2C%20Tanzania!5e0!3m2!1sen!2s!4v1700000000000!5m2!1sen!2s"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      <WhatsAppButton />
      <PublicFooter />
    </div>
  );
}
