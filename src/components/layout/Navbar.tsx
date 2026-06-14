import Link from "next/link";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto max-w-6xl px-4 flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600">
            <MapPin className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">TripLoop</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link
            href="/explore"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Explore Trips
          </Link>
          <Link
            href="/apply-creator"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            Become a Creator
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/waitlist">
            <Button variant="outline" size="sm">
              Join Waitlist
            </Button>
          </Link>
          <Link href="/apply-creator" className="hidden md:block">
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white">
              Apply as Creator
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
