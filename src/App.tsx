import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import ScrollToTop from "@/components/ScrollToTop";

// Route-level code splitting: each page ships as its own chunk so the
// initial payload only carries what the landing route actually needs.
const Index = lazy(() => import("@/pages/Index"));
const Upload = lazy(() => import("@/pages/Upload"));
const Check = lazy(() => import("@/pages/Check"));
const ApiTest = lazy(() => import("@/pages/ApiTest"));
const NotFound = lazy(() => import("@/pages/NotFound"));

const RouteFallback = () => (
  <div
    className="flex min-h-screen items-center justify-center bg-background"
    role="status"
    aria-label="Loading"
  >
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
  </div>
);

const App = () => {
  return (
    <Router>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/upload" element={<Upload />} />
          <Route path="/check" element={<Check />} />
          <Route path="/api-test" element={<ApiTest />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <ScrollToTop />
      <Toaster />
    </Router>
  );
};

export default App;
