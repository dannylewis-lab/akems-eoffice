import Link from "next/link";
import { Anchor, Phone, Mail, MapPin, MessageCircle } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="bg-[#0f2557] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-amber-400 rounded-lg flex items-center justify-center">
                <Anchor className="w-5 h-5 text-[#0f2557]" />
              </div>
              <div>
                <div className="font-display font-bold text-white text-lg">AKEMO'S INVESTMENT</div>
                <div className="text-blue-300 text-xs tracking-widest">CLEARING & FORWARDING</div>
              </div>
            </div>
            <p className="text-blue-200 text-sm leading-relaxed">
              Professional clearing and forwarding services in Tanzania. Fast, reliable, and compliant with all regulatory requirements.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-amber-400 font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-blue-200">
              {[["Home", "/"], ["About Us", "/about"], ["Services", "/services"], ["Contact", "/contact"]].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-amber-400 font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3 text-sm text-blue-200">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                +255 778 453 834
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                info@akemsinvestment.co.tz
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                Dar es Salaam, Tanzania
              </li>
              <li>
                <a
                  href="https://wa.me/255778453834"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 mt-2 px-4 py-2 bg-green-500 text-white rounded-lg text-sm hover:bg-green-600 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-blue-800 text-center text-blue-400 text-xs">
          © {new Date().getFullYear()} AKEMO'S INVESTMENT. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
