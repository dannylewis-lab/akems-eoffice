import Link from "next/link";
import { Anchor, Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0f2557] flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Anchor className="w-10 h-10 text-[#0f2557]" />
        </div>
        <div className="text-8xl font-bold text-amber-400 mb-2">404</div>
        <h1 className="text-2xl font-bold text-white mb-3">Page Not Found</h1>
        <p className="text-blue-200 mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-amber-400 text-[#0f2557] font-semibold rounded-lg hover:bg-amber-300 transition-colors"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/track"
            className="flex items-center justify-center gap-2 px-6 py-3 border border-blue-400 text-blue-200 font-semibold rounded-lg hover:bg-blue-900 transition-colors"
          >
            <Search className="w-4 h-4" />
            Track Shipment
          </Link>
        </div>
      </div>
    </div>
  );
}
