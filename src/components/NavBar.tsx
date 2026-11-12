import { Link } from "react-router-dom";
import { Swords } from "lucide-react";

import { FontSizeToggle } from "@/components/FontSizeToggle";
import { NavLink } from "@/components/NavLink";
import { ThemeToggle } from "@/components/ThemeToggle";

/** Primary navigation with route links plus theme + font-size controls. */
export function NavBar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <nav className="container flex h-14 items-center justify-between gap-2 px-4">
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-lg font-bold tracking-wide focus-ring"
        >
          <Swords className="size-5 text-primary" aria-hidden="true" />
          {/* Phones show the mark alone so the links fit on one line. */}
          <span className="sr-only sm:not-sr-only">Age of Plan</span>
        </Link>

        <div className="flex items-center gap-1">
          <span className="hidden sm:block">
            <NavLink to="/" end>
              Home
            </NavLink>
          </span>
          <NavLink to="/library">Library</NavLink>
          <NavLink to="/build/new">New build</NavLink>
          <div className="ml-1 flex items-center border-l border-border pl-1">
            <ThemeToggle />
            <FontSizeToggle />
          </div>
        </div>
      </nav>
    </header>
  );
}

export default NavBar;
