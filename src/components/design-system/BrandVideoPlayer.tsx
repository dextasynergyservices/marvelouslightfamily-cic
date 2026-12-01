"use client";

import { Film, Maximize2, Minimize2, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useOptionalCalmMode } from "@/components/providers/CalmModeProvider";
import { resolvePlayableVideoAsset } from "@/lib/media-url";
import { cn } from "@/lib/utils";

export type BrandVideoPlayerMode = "ambient" | "player" | "card";

export interface BrandVideoPlayerProps {
	src: string;
	alt?: string;
	mode?: BrandVideoPlayerMode;
	posterUrl?: string;
	className?: string;
	videoClassName?: string;
	autoPlay?: boolean;
	loop?: boolean;
	showControls?: boolean;
}

function formatDuration(seconds: number): string {
	if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
	const total = Math.floor(seconds);
	const mins = Math.floor(total / 60);
	const secs = total % 60;
	return `${mins}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Branded, SEND-accessible HTML5 video player for Marvellous Light Family CIC.
 * Automatically resolves cross-browser Cloudinary H.264/VP9 streams + poster frames,
 * respects Calm Mode preferences, and falls back gracefully if autoplay is blocked.
 */
export function BrandVideoPlayer(props: BrandVideoPlayerProps) {
	const asset = useMemo(() => resolvePlayableVideoAsset(props.src), [props.src]);
	const sourceSignature = asset.sources.map((s) => s.src).join("|");
	return <BrandVideoSurface key={sourceSignature} {...props} asset={asset} />;
}

function BrandVideoSurface({
	alt = "Video",
	mode = "ambient",
	posterUrl,
	className,
	videoClassName,
	autoPlay,
	loop,
	showControls,
	asset,
}: BrandVideoPlayerProps & {
	asset: ReturnType<typeof resolvePlayableVideoAsset>;
}) {
	const calmModeCtx = useOptionalCalmMode();
	const effectiveCalmMode = calmModeCtx?.effectiveCalmMode ?? false;
	const containerRef = useRef<HTMLDivElement>(null);
	const videoRef = useRef<HTMLVideoElement>(null);
	const progressId = useId();

	const shouldAutoPlay = autoPlay ?? (mode === "ambient" || mode === "card");
	const shouldLoop = loop ?? (mode === "ambient" || mode === "card");
	const hasInteractiveControls = showControls ?? mode === "player";
	const resolvedPoster = posterUrl ?? asset.posterUrl;

	const [isPlaying, setIsPlaying] = useState(false);
	const [isMuted, setIsMuted] = useState(true);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [isFullscreen, setIsFullscreen] = useState(false);
	const [hasError, setHasError] = useState(false);
	const [failedSources, setFailedSources] = useState(0);

	// Keep DOM `muted` & `defaultMuted` synchronized across hydration and toggles.
	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;
		video.defaultMuted = true;
		video.muted = isMuted;
	}, [isMuted]);

	const attemptPlay = useCallback(async () => {
		const video = videoRef.current;
		if (!video) return false;
		try {
			await video.play();
			setHasError(false);
			setIsPlaying(true);
			return true;
		} catch {
			setIsPlaying(false);
			return false;
		}
	}, []);

	// Handle Calm Mode & automatic ambient/card playback safely.
	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;
		if (effectiveCalmMode) {
			video.pause();
			setIsPlaying(false);
			return;
		}
		if (shouldAutoPlay && !hasError) {
			void attemptPlay();
		}
	}, [attemptPlay, effectiveCalmMode, hasError, shouldAutoPlay]);

	useEffect(() => {
		const onFsChange = () => {
			setIsFullscreen(Boolean(document.fullscreenElement));
		};
		document.addEventListener("fullscreenchange", onFsChange);
		return () => document.removeEventListener("fullscreenchange", onFsChange);
	}, []);

	const togglePlay = useCallback(
		(event?: React.MouseEvent | React.KeyboardEvent) => {
			event?.stopPropagation();
			const video = videoRef.current;
			if (!video) return;
			if (isPlaying || (!video.paused && !video.ended)) {
				video.pause();
				setIsPlaying(false);
			} else {
				void attemptPlay();
			}
		},
		[attemptPlay, isPlaying],
	);

	const toggleMute = useCallback((event?: React.MouseEvent) => {
		event?.stopPropagation();
		const video = videoRef.current;
		if (!video) return;
		const nextMuted = !video.muted;
		video.muted = nextMuted;
		setIsMuted(nextMuted);
	}, []);

	const handleSeek = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		event.stopPropagation();
		const video = videoRef.current;
		if (!video) return;
		const nextTime = Number(event.target.value);
		if (Number.isFinite(nextTime)) {
			video.currentTime = nextTime;
			setCurrentTime(nextTime);
		}
	}, []);

	const toggleFullscreen = useCallback(async (event?: React.MouseEvent) => {
		event?.stopPropagation();
		const container = containerRef.current;
		const video = videoRef.current;
		try {
			if (document.fullscreenElement) {
				await document.exitFullscreen();
				return;
			}
			if (container?.requestFullscreen) {
				await container.requestFullscreen();
				return;
			}
			const webkitVideo = video as
				| (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
				| null;
			webkitVideo?.webkitEnterFullscreen?.();
		} catch {
			// Fullscreen rejected by browser permissions or embedded frame — ignore safely.
		}
	}, []);

	const handleRetry = useCallback(
		(event: React.MouseEvent) => {
			event.stopPropagation();
			setHasError(false);
			setFailedSources(0);
			const video = videoRef.current;
			if (!video) return;
			if (typeof video.load === "function") {
				video.load();
			}
			void attemptPlay();
		},
		[attemptPlay],
	);

	const handleSourceError = useCallback(() => {
		setFailedSources((prev) => {
			const next = prev + 1;
			if (next >= Math.max(asset.sources.length, 1)) {
				setHasError(true);
			}
			return next;
		});
	}, [asset.sources.length]);

	const safeDuration = Math.max(duration, 0);
	const progressPct =
		safeDuration > 0 ? Math.min(100, Math.max(0, (currentTime / safeDuration) * 100)) : 0;

	return (
		<div
			ref={containerRef}
			className={cn(
				"group relative size-full overflow-hidden bg-[#0B0D12] text-white select-none",
				className,
			)}
		>
			<video
				ref={videoRef}
				poster={resolvedPoster}
				muted={isMuted}
				loop={shouldLoop}
				playsInline
				preload={mode === "card" ? "metadata" : "auto"}
				aria-label={alt}
				onCanPlay={() => {
					if (shouldAutoPlay && !effectiveCalmMode && !isPlaying) {
						void attemptPlay();
					}
				}}
				onPlay={() => {
					setIsPlaying(true);
					setHasError(false);
				}}
				onPause={() => setIsPlaying(false)}
				onEnded={() => {
					if (!shouldLoop) setIsPlaying(false);
				}}
				onLoadedMetadata={(e) => {
					const el = e.currentTarget;
					if (Number.isFinite(el.duration)) setDuration(el.duration);
				}}
				onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
				onError={() => {
					if (asset.sources.length <= 1 || failedSources >= asset.sources.length) {
						setHasError(true);
					}
				}}
				className={cn("size-full object-cover", videoClassName)}
			>
				{asset.sources.map((source) => (
					<source
						key={source.src}
						src={source.src}
						type={source.type}
						onError={handleSourceError}
					/>
				))}
			</video>

			{/* Card Mode: nested inside <Link> — render badge only, never interactive buttons */}
			{mode === "card" && (
				<span className="pointer-events-none absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-[#0B0D12]/75 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white uppercase backdrop-blur-md">
					<Film className="size-3 text-brand-teal" aria-hidden="true" />
					<span>Video</span>
				</span>
			)}

			{/* Full Custom Branded Player Controls (Admin Previews & Explicit ShowControls) */}
			{hasInteractiveControls && !hasError && (
				<>
					{!isPlaying && (
						<button
							type="button"
							onClick={togglePlay}
							aria-label={`Play ${alt}`}
							className="absolute inset-0 z-10 flex items-center justify-center bg-[#0B0D12]/30 transition-colors hover:bg-[#0B0D12]/20 focus-visible:outline-none"
						>
							<span className="inline-flex size-14 items-center justify-center rounded-full bg-brand-teal text-white shadow-xl ring-4 ring-white/20 transition-transform group-hover:scale-105">
								<Play className="ml-0.5 size-6 fill-current" aria-hidden="true" />
							</span>
						</button>
					)}

					<div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#0B0D12]/90 via-[#0B0D12]/55 to-transparent px-3 pt-8 pb-3 sm:px-4 sm:pb-3.5">
						<div className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0B0D12]/75 px-3 py-1.5 backdrop-blur-md">
							<button
								type="button"
								onClick={togglePlay}
								aria-label={isPlaying ? `Pause ${alt}` : `Play ${alt}`}
								aria-pressed={isPlaying}
								className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-brand-teal"
							>
								{isPlaying ? (
									<Pause className="size-3.5" aria-hidden="true" />
								) : (
									<Play className="ml-0.5 size-3.5 fill-current" aria-hidden="true" />
								)}
							</button>

							<label htmlFor={progressId} className="sr-only">
								Video progress
							</label>
							<input
								id={progressId}
								type="range"
								min={0}
								max={safeDuration}
								step={0.1}
								value={Math.min(currentTime, safeDuration)}
								onChange={handleSeek}
								onClick={(e) => e.stopPropagation()}
								style={{
									background: `linear-gradient(to right, #13A5B8 ${progressPct}%, rgba(255,255,255,0.22) ${progressPct}%)`,
								}}
								className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-brand-teal"
							/>

							<span className="shrink-0 font-mono text-[11px] tabular-nums text-white/80">
								{formatDuration(currentTime)}
								{duration > 0 ? ` / ${formatDuration(duration)}` : ""}
							</span>

							<button
								type="button"
								onClick={toggleMute}
								aria-label={isMuted ? `Unmute ${alt}` : `Mute ${alt}`}
								aria-pressed={!isMuted}
								className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-brand-teal"
							>
								{isMuted ? (
									<VolumeX className="size-3.5" aria-hidden="true" />
								) : (
									<Volume2 className="size-3.5" aria-hidden="true" />
								)}
							</button>

							<button
								type="button"
								onClick={toggleFullscreen}
								aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
								aria-pressed={isFullscreen}
								className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-brand-teal"
							>
								{isFullscreen ? (
									<Minimize2 className="size-3.5" aria-hidden="true" />
								) : (
									<Maximize2 className="size-3.5" aria-hidden="true" />
								)}
							</button>
						</div>
					</div>
				</>
			)}

			{/* Error Fallback */}
			{hasError && (
				<div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2.5 bg-[#0B0D12]/90 px-4 text-center">
					<p className="text-xs font-medium text-white/80">Unable to play this video format.</p>
					{hasInteractiveControls ? (
						<button
							type="button"
							onClick={handleRetry}
							className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
						>
							<RotateCcw className="size-3.5" aria-hidden="true" />
							<span>Retry</span>
						</button>
					) : null}
				</div>
			)}
		</div>
	);
}
