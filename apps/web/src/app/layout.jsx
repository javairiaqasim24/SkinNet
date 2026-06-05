import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import Navigation from "@/components/Navigation";
import { useState, useEffect } from "react";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 30, // 30 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout({ children }) {
  const [pathname, setPathname] = useState("");

  useEffect(() => {
    setPathname(window.location.pathname);
  }, []);

  const isAuthPage = pathname.startsWith("/account");
  const isLandingPage = pathname === "/";
  const showNav = !(isAuthPage || isLandingPage || pathname === "");

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex flex-col lg:flex-row min-h-screen bg-[#F8FAFC]">
        {showNav && <Navigation />}
        <main
          className={`flex-1 w-full relative ${showNav ? "lg:max-h-screen lg:overflow-y-auto" : ""}`}
        >
          {children}
        </main>
      </div>
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
