import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowRightIcon, PhoneCallIcon } from "lucide-react";

export function HeroSection() {
	return (
		<section className="mx-auto w-full max-w-5xl overflow-hidden pt-16 pb-20">
			{/* Shades */}
			<div
				aria-hidden="true"
				className="absolute inset-0 size-full overflow-hidden"
			>
				<div
					className={cn(
						"absolute inset-0 isolate -z-10",
						"bg-[radial-gradient(20%_80%_at_20%_0%,rgba(124,58,237,0.1),transparent)]"
					)}
				/>
			</div>
			<div className="relative z-10 flex max-w-2xl flex-col gap-5 px-4 mx-auto text-center items-center">
				<a
					className={cn(
						"group flex w-fit items-center gap-3 rounded-full border bg-card p-1 pr-3 shadow-sm",
						"fade-in slide-in-from-bottom-10 animate-in fill-mode-backwards transition-all delay-500 duration-500 ease-out"
					)}
					href="/demo-booking"
				>
					<div className="rounded-full border bg-primary/10 px-2 py-0.5">
						<p className="font-mono text-xs text-primary font-bold">14-DAY TRIAL</p>
					</div>

					<span className="text-xs font-medium">Free setup and onboarding</span>
					<span className="block h-4 border-l" />

					<div className="pr-1">
						<ArrowRightIcon className="size-3 text-muted-foreground -translate-x-0.5 duration-150 ease-out group-hover:translate-x-0.5" />
					</div>
				</a>

				<h1
					className={cn(
						"text-balance font-bold text-4xl text-foreground leading-tight md:text-6xl tracking-tight",
						"fade-in slide-in-from-bottom-10 animate-in fill-mode-backwards delay-100 duration-500 ease-out"
					)}
				>
					Premium Management Software for Restaurants
				</h1>

				<p
					className={cn(
						"text-muted-foreground text-base sm:text-lg md:text-xl max-w-[600px] leading-relaxed",
						"fade-in slide-in-from-bottom-10 animate-in fill-mode-backwards delay-200 duration-500 ease-out"
					)}
				>
					Streamline your POS billing, kitchen operations, table management, and inventory—all in one beautifully simple platform designed for Nepal.
				</p>

				<div className="fade-in slide-in-from-bottom-10 flex w-fit animate-in items-center justify-center gap-3 fill-mode-backwards pt-4 delay-300 duration-500 ease-out">
					<Button variant="outline" size="lg" className="rounded-full px-6" asChild>
                        <a href="/contact">
                            <PhoneCallIcon className="size-4 mr-2" />{" "}
                            Talk to Sales
                        </a>
					</Button>
					<Button size="lg" className="rounded-full px-8 shadow-lg shadow-primary/20" asChild>
                        <a href="/dashboard">
                            View Dashboard{" "}
                            <ArrowRightIcon className="size-4 ml-2" />
                        </a>
					</Button>
				</div>
			</div>
			<div className="relative mt-16 px-4">
				<div
					className={cn(
						"absolute -inset-x-20 inset-y-0 -translate-y-1/3 scale-120 rounded-full",
						"bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.1),transparent,transparent)]",
						"blur-[50px]"
					)}
				/>
				<div
					className={cn(
						"relative mx-auto max-w-[1000px] overflow-hidden rounded-2xl border bg-background/50 p-2 shadow-2xl backdrop-blur-sm ring-1 ring-white/10",
						"fade-in slide-in-from-bottom-5 animate-in fill-mode-backwards delay-100 duration-1000 ease-out"
					)}
				>
					<img
						alt="RestaurantOS Dashboard Screen"
						className="z-2 aspect-[16/10] md:aspect-video rounded-xl border object-cover w-full shadow-inner"
						src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1920&q=80"
					/>
                    <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-black/10 dark:ring-white/10 pointer-events-none"></div>
				</div>
			</div>
		</section>
	);
}
