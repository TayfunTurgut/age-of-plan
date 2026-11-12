import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

/** 404 page for unmatched routes. */
export default function NotFound() {
  return (
    <section className="page-enter mx-auto max-w-xl py-16 text-center">
      <p className="font-display text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted-foreground">
        That page doesn&apos;t exist. It may have moved, or the link is wrong.
      </p>
      <Button asChild className="mt-6">
        <Link to="/">Back home</Link>
      </Button>
    </section>
  );
}
