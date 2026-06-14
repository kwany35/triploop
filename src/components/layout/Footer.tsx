import Link from "next/link";
import { MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-muted/30 mt-auto">
      <div className="container mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link href="/" className="flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600">
                <MapPin className="h-3.5 w-3.5 text-white" />
              </div>
              <span className="font-bold">TripLoop</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Creator-made travel routes, verified by real travelers.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-3">Explore</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/explore" className="hover:text-foreground transition-colors">
                  Browse Trips
                </Link>
              </li>
              <li>
                <Link href="/creator/tomoko_travels" className="hover:text-foreground transition-colors">
                  Featured Creators
                </Link>
              </li>
              <li>
                <Link href="/waitlist" className="hover:text-foreground transition-colors">
                  Join Buyer Waitlist
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-sm mb-3">Creators</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/apply-creator" className="hover:text-foreground transition-colors">
                  Apply as Creator
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center text-xs text-muted-foreground">
          © 2025 TripLoop. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
