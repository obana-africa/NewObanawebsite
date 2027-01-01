"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import "./festive.css";

/**
 * The Christmas look runs from 1 December and is gone when 2 January starts, on the visitor's clock.
 * NEXT_PUBLIC_FESTIVE=off hides it, =on forces it.
 */
export function isFestive(now = new Date()) {
	if (process.env.NEXT_PUBLIC_FESTIVE === "off") return false;
	if (process.env.NEXT_PUBLIC_FESTIVE === "on") return true;
	const month = now.getMonth();
	return month === 11 || (month === 0 && now.getDate() < 2);
}

const watchClock = (check: () => void) => {
	const timer = setInterval(check, 30000);
	document.addEventListener("visibilitychange", check);
	return () => {
		clearInterval(timer);
		document.removeEventListener("visibilitychange", check);
	};
};

/** The same answer, kept current, so a page left open drops the decorations when they end. */
export const useFestive = () => useSyncExternalStore(watchClock, () => isFestive(), () => false);

/** On 1 January the Christmas pieces give way to New Year ones. */
export const useNewYear = () => useSyncExternalStore(watchClock, () => isFestive() && new Date().getMonth() === 0, () => false);

/** Turns the look on for the page around it. */
export function FestivePage() {
	const on = useFestive();
	useLayoutEffect(() => {
		if (!on) return;
		document.documentElement.dataset.festive = "christmas";
		return () => {
			delete document.documentElement.dataset.festive;
		};
	}, [on]);
	return <Snowfall />;
}

/* Where the bulbs are in each picture, in its own pixels: x, y and how wide the glow is. */
type Light = [x: number, y: number, glow: number];
const LEFT_LIGHTS: Light[] = [[20, 35, 34], [76, 16, 40], [96, 45, 18], [163, 9, 38], [203, 39, 28], [301, 25, 30], [399, 12, 28], [457, 11, 28]];
const CENTRE_LIGHTS: Light[] = [[93, 16, 30], [161, 20, 28], [202, 10, 24], [221, 41, 24], [288, 45, 34], [362, 43, 24], [395, 22, 32], [454, 11, 26], [324, 11, 28]];

function SantaHat({ className }: { className: string }) {
	const on = useFestive();
	const newYear = useNewYear();
	return on && !newYear ? <img src="/festive/santa-hat.webp" alt="" aria-hidden="true" className={className} /> : null;
}

const HERO_LIGHTS: Light[] = [[216, 33, 74], [196, 66, 26], [238, 74, 28], [189, 88, 26], [255, 98, 28], [176, 116, 30], [200, 113, 20], [206, 121, 20], [225, 129, 22], [266, 133, 34]];
const NEW_YEAR_LIGHTS: Light[] = [[226, 50, 92], [258, 102, 52], [214, 118, 40], [205, 26, 20], [252, 30, 20], [262, 62, 20], [198, 70, 20]];

function Lights({ at, width, height }: { at: Light[]; width: number; height: number }) {
	return (
		<>
			{at.map(([x, y, glow], i) => (
				<span
					key={`${x}-${y}`}
					className="festive-light"
					style={{
						left: `${(x / width) * 100}%`,
						top: `${(y / height) * 100}%`,
						width: `${(glow / width) * 100}%`,
						animationDuration: `${1.6 + (i % 4) * 0.45}s`,
						animationDelay: `${-(i * 0.7) % 3}s`,
					}}
				/>
			))}
		</>
	);
}

export function Snowflake({ size = 20, className, style }: { size?: number; className?: string; style?: React.CSSProperties }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={1.4}
			strokeLinecap="round"
			aria-hidden="true"
			className={className}
			style={style}
		>
			{[0, 60, 120].map((r) => (
				<path key={r} transform={`rotate(${r} 12 12)`} d="M12 1.5v21M12 5.5 9.4 3.2M12 5.5l2.6-2.3M12 9 8.9 6.4M12 9l3.1-2.6M12 18.5l-2.6 2.3M12 18.5l2.6 2.3M12 15l-3.1 2.6M12 15l3.1 2.6" />
			))}
		</svg>
	);
}

type Flake = [left: number, size: number, seconds: number, offset: number];

/* Sizes under 6 are drawn as soft dots; `offset` is how far through its fall a flake starts. */
const FLAKES: Flake[] = [
	[3.0, 4, 16, 0.95], [64.8, 18, 17, 0.65], [28.6, 5, 12, 0.82], [90.4, 3, 12, 0.37], [54.2, 24, 11, 0.91],
	[18.0, 6, 14, 0.04], [79.8, 16, 17, 0.42], [43.6, 4, 14, 0.09], [7.4, 20, 17, 0.06], [69.2, 3, 20, 0.12],
	[33.0, 5, 14, 0.63], [94.8, 32, 20, 0.95], [58.6, 4, 20, 0.59], [22.4, 14, 11, 0.98], [84.2, 5, 11, 0.56],
	[48.0, 22, 13, 0.29], [11.8, 3, 13, 0.54], [73.6, 17, 20, 0.31], [37.4, 4, 21, 0.18], [1.2, 5, 20, 0.57],
	[63.0, 26, 14, 0.37], [26.8, 3, 19, 0.71], [88.6, 15, 20, 0.06], [52.4, 5, 14, 0.5], [16.2, 19, 19, 0.43],
	[78.0, 4, 16, 0.47], [41.8, 3, 18, 0.36], [5.6, 21, 14, 0.79], [67.4, 5, 22, 0.78], [31.2, 16, 12, 0.57],
];

/** Snow falling over the whole screen, in front of the page but never in the way of a click. */
export function Snowfall() {
	const on = useFestive();
	if (!on) return null;
	return (
		<div className="festive-snow" aria-hidden="true">
			{FLAKES.map(([left, size, seconds, offset]) => (
				<span
					key={left}
					className="festive-fall"
					style={{
						left: `${left}%`,
						animationDuration: `${seconds}s`,
						animationDelay: `${-seconds * offset}s`,
					}}
				>
					{size < 6 ? (
						<i className="festive-dot" style={{ width: size, height: size }} />
					) : (
						<Snowflake size={size} className="festive-spin" />
					)}
				</span>
			))}
		</div>
	);
}

/** A slim row of branches and lights along the bottom edge. */
export function GarlandBottom() {
	const on = useFestive();
	if (!on) return null;
	return (
		<div className="festive-bottom" aria-hidden="true">
			<i />
			<i className="festive-bottom-glow" />
		</div>
	);
}

const TREE_LIGHTS: Light[] = [[308, 61, 150], [364, 224, 90], [178, 294, 80], [199, 348, 80], [386, 336, 90], [284, 418, 80], [324, 408, 80], [139, 474, 100], [436, 486, 90], [231, 526, 90], [311, 581, 90], [303, 254, 80]];

/** The little tree that stands at the foot of the sidebar. */
export function SidebarTree() {
	const on = useFestive();
	const newYear = useNewYear();
	if (!on || newYear) return null;
	return (
		<div className="festive-tree" aria-hidden="true">
			<img src="/festive/sidebar-tree.webp" alt="" />
			<Lights at={TREE_LIGHTS} width={560} height={654} />
		</div>
	);
}

/** Garlands for public pages: slimmer, and clear of the buttons in the corners. */
export function SlimGarlands() {
	const on = useFestive();
	if (!on) return null;
	return (
		<div className="festive-slim" aria-hidden="true">
			<div className="festive-garland festive-slim-left">
				<img src="/festive/garland-left.webp" alt="" />
				<Lights at={LEFT_LIGHTS} width={510} height={90} />
			</div>
			<div className="festive-garland festive-slim-centre">
				<img src="/festive/garland-centre.webp" alt="" />
				<Lights at={CENTRE_LIGHTS} width={550} height={92} />
				<img src="/festive/ball-centre.webp" alt="" className="festive-ball festive-ball-centre" />
			</div>
			<div className="festive-slim-right">
				<div className="festive-garland">
					<img src="/festive/garland-left.webp" alt="" />
					<Lights at={LEFT_LIGHTS} width={510} height={90} />
				</div>
			</div>
		</div>
	);
}

/** Branches along the top edge of whatever follows it. */
export function EdgeGarland() {
	const on = useFestive();
	return on ? (
		<div className="festive-edge">
			<GarlandBottom />
		</div>
	) : null;
}

/** Snow and a tree for a navy footer. */
export function FooterDecor() {
	const on = useFestive();
	return on ? (
		<>
			<SidebarTree />
		</>
	) : null;
}

/** The Santa hat, for the corner of the logo beside it. */
export function LogoHat() {
	return <SantaHat className="festive-logo-hat" />;
}

function HeroArt() {
	const newYear = useNewYear();
	return (
		<div className={`festive-hero-art ${newYear ? "festive-new-year" : ""}`}>
			<img src={newYear ? "/festive/happy-new-year.webp" : "/festive/merry-christmas.webp"} alt={newYear ? "Happy New Year" : "Merry Christmas"} />
			<span className="festive-shine" aria-hidden="true" />
			<Lights at={newYear ? NEW_YEAR_LIGHTS : HERO_LIGHTS} width={282} height={166} />
		</div>
	);
}

const greetedKey = () => (new Date().getMonth() === 0 ? "obana.new-year-greeted" : "obana.christmas-greeted");
const alreadyGreeted = () => {
	try {
		return sessionStorage.getItem(greetedKey()) === "yes";
	} catch {
		return false;
	}
};

/** The season's greeting: opens once per visit, shortly after the site does. */
export function GreetingModal() {
	const newYear = useNewYear();
	const on = useFestive();
	const ref = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		if (!on || alreadyGreeted()) return;
		const timer = setTimeout(() => {
			const dialog = ref.current;
			if (!dialog || dialog.open) return;
			dialog.showModal();
			try {
				sessionStorage.setItem(greetedKey(), "yes");
			} catch {}
		}, 900);
		return () => clearTimeout(timer);
	}, [on, newYear]);

	if (!on) return null;
	const close = () => ref.current?.close();
	return (
		<dialog ref={ref} className="festive-modal" aria-labelledby="festive-modal-title" onClick={(e) => e.target === e.currentTarget && close()}>
			<div className="festive-modal-card">
				<SantaHat className="festive-hat" />
				<button type="button" className="festive-modal-x" aria-label="Close greeting" onClick={close}>
					<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
						<path d="M6 6l12 12M18 6L6 18" />
					</svg>
				</button>
				<HeroArt />
				<h2 id="festive-modal-title">{newYear ? "Happy New Year from Obana" : "Happy holidays from Obana"}</h2>
				<p>
					{newYear
						? "Thank you for being part of our story. We wish you a year of growth, good health and great sales."
						: "Thank you for being part of our year. We wish you a merry Christmas and a happy New Year."}
				</p>
				<button type="button" className="festive-modal-ok" onClick={close}>
					Continue to site
				</button>
			</div>
		</dialog>
	);
}
