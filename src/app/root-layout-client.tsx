"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePathname } from "next/navigation";

import "./globals.css";
import Header from "@/components/external/components/header";
import Footer from "@/components/external/components/footer";
import CookieConsent from "@/components/external/components/cookie-consent";
import { ModalProvider } from "@/contexts/modal-context";
import { EdgeGarland, FestivePage, GreetingModal } from "@/components/festive/festive";
import { Toaster } from "sonner";
import Aos from "aos";
import { useEffect } from "react";
import "aos/dist/aos.css";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 5 * 60 * 1000,
			gcTime: 10 * 60 * 1000,
			// refetchOnMount: false,
			// refetchOnWindowFocus: false,

			refetchOnMount: "always",
			refetchOnReconnect: true,
			refetchOnWindowFocus: true,
			retry: 1,
		},
	},
});

const ROUTES_WITHOUT_GLOBAL_HEADER = ["/custom-sourcing"];

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	const pathname = usePathname();
	const hideGlobalHeader = ROUTES_WITHOUT_GLOBAL_HEADER.some((r) =>
		pathname?.startsWith(r)
	);

	useEffect(() => {
		Aos.init({
			once: false,
			mirror: true,
			offset: 30,
			duration: 1000,
			delay: 20,
			// easing: "ease-in-sine",
		});
	}, []);

	return (
		<QueryClientProvider client={queryClient}>
			<ModalProvider>
				<FestivePage />
				<GreetingModal />
				{!hideGlobalHeader && <Header />}
				<main className={hideGlobalHeader ? undefined : "festive-offset"}>{children}</main>
				<EdgeGarland />
				<Footer />
				<Toaster richColors duration={5000} />
				{/* Last in the tree and fixed to the bottom, so it sits
				    over the page without moving anything on it. */}
				<CookieConsent />
			</ModalProvider>
		</QueryClientProvider>
	);
}
