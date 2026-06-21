
import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Home, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    document.title = "404 Not Found - LGS JTI ART SUBMISSIONS";
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <main className="min-h-screen w-full flex items-center justify-center px-6 py-16">
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/70 -z-10" />
      <div className="glass max-w-md w-full rounded-2xl p-10 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Compass className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
          404
        </p>
        <h1 className="mt-4 text-2xl font-semibold text-white">
          This page has wandered off
        </h1>
        <p className="mt-3 text-muted-foreground">
          We couldn&apos;t find the page you were looking for. It may have been
          moved, or the link might be out of date.
        </p>
        <Button asChild className="mt-8 bg-primary hover:bg-primary/90">
          <Link to="/">
            <Home className="mr-2 h-4 w-4" aria-hidden="true" />
            Return to Home
          </Link>
        </Button>
      </div>
    </main>
  );
};

export default NotFound;
