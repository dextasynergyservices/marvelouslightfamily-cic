import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FaqSplitEditor } from "@/components/admin/SectionEditors/InnerContentEditors";
import { BrandVideoPlayer, SmartMedia } from "@/components/design-system";
import { PillarsValuesSection } from "@/components/home/PillarsValuesSection";
import { CalmModeProvider } from "@/components/providers/CalmModeProvider";
import { isVideoMediaUrl, resolvePlayableVideoAsset } from "@/lib/media-url";
import type { PageSectionContent } from "@/lib/validators/sections";

type FaqSplitData = Extract<PageSectionContent, { sectionType: "faq_split" }>;

function FaqEditorHarness() {
	const [faq, setFaq] = useState<FaqSplitData>({
		sectionType: "faq_split",
		heading: "Common Questions",
		items: [{ question: "Do we need a diagnosis?", answer: "No diagnosis is needed." }],
	});
	return <FaqSplitEditor data={faq} onChange={setFaq} />;
}

describe("Cloudinary Media URL Resolver, BrandVideoPlayer, SmartMedia & Editor Focus Stability", () => {
	const originalPlay = HTMLMediaElement.prototype.play;
	const originalPause = HTMLMediaElement.prototype.pause;
	const originalLoad = HTMLMediaElement.prototype.load;

	afterEach(() => {
		HTMLMediaElement.prototype.play = originalPlay;
		HTMLMediaElement.prototype.pause = originalPause;
		HTMLMediaElement.prototype.load = originalLoad;
		localStorage.clear();
		vi.restoreAllMocks();
	});

	it("transcodes Cloudinary .mov/.mp4 video URLs to H.264 MP4 + VP9 WebM + first-frame JPG poster", () => {
		const movUrl =
			"https://res.cloudinary.com/djyarsuk6/video/upload/v1796133480/mlfcic/hero/clip.mov";
		expect(isVideoMediaUrl(movUrl)).toBe(true);
		expect(isVideoMediaUrl("https://res.cloudinary.com/djyarsuk6/image/upload/v1/sample.jpg")).toBe(
			false,
		);

		const asset = resolvePlayableVideoAsset(movUrl);
		expect(asset.posterUrl).toBe(
			"https://res.cloudinary.com/djyarsuk6/video/upload/so_0,f_jpg,q_auto/v1796133480/mlfcic/hero/clip.jpg",
		);
		expect(asset.sources[0]).toEqual({
			src: "https://res.cloudinary.com/djyarsuk6/video/upload/f_mp4,vc_h264,q_auto/v1796133480/mlfcic/hero/clip.mp4",
			type: "video/mp4",
		});
		expect(asset.sources[1]).toEqual({
			src: "https://res.cloudinary.com/djyarsuk6/video/upload/f_webm,vc_vp9,q_auto/v1796133480/mlfcic/hero/clip.webm",
			type: "video/webm",
		});
	});

	it("plays silent muted loops in frontend ambient mode without Pause or Sound buttons", async () => {
		const playSpy = vi.fn(async () => undefined);
		const pauseSpy = vi.fn();
		HTMLMediaElement.prototype.play = playSpy;
		HTMLMediaElement.prototype.pause = pauseSpy;
		HTMLMediaElement.prototype.load = vi.fn();

		const { container } = render(
			<SmartMedia
				src="https://res.cloudinary.com/demo/video/upload/v1/hero-clip.mov"
				alt="Hero Highlight"
				videoMode="ambient"
			/>,
		);

		const video = screen.getByLabelText("Hero Highlight") as HTMLVideoElement;
		expect(video.getAttribute("poster")).toContain("so_0,f_jpg,q_auto");
		expect(video.muted).toBe(true);
		expect(video.loop).toBe(true);
		expect(video.querySelectorAll("source").length).toBe(3);

		await waitFor(() => {
			expect(playSpy).toHaveBeenCalled();
		});
		expect(container.querySelectorAll("button")).toHaveLength(0);
	});

	it("renders interactive Play/Pause and Mute/Unmute controls in Admin player mode", async () => {
		const playSpy = vi.fn(async () => undefined);
		const pauseSpy = vi.fn();
		HTMLMediaElement.prototype.play = playSpy;
		HTMLMediaElement.prototype.pause = pauseSpy;
		HTMLMediaElement.prototype.load = vi.fn();

		render(
			<BrandVideoPlayer
				src="https://res.cloudinary.com/demo/video/upload/v1/hero-clip.mov"
				alt="Hero Highlight"
				mode="player"
			/>,
		);

		const video = screen.getByLabelText("Hero Highlight") as HTMLVideoElement;
		const playButtons = screen.getAllByRole("button", { name: "Play Hero Highlight" });
		fireEvent.click(playButtons[0]);

		await waitFor(() => {
			expect(playSpy).toHaveBeenCalled();
		});

		const pauseBtn = screen.getByRole("button", { name: "Pause Hero Highlight" });
		fireEvent.click(pauseBtn);
		expect(pauseSpy).toHaveBeenCalled();

		const unmuteBtn = screen.getByRole("button", { name: "Unmute Hero Highlight" });
		fireEvent.click(unmuteBtn);
		expect(video.muted).toBe(false);
		expect(screen.getByRole("button", { name: "Mute Hero Highlight" })).toBeInTheDocument();
	});

	it("respects Calm Mode in frontend ambient mode by pausing video silently", async () => {
		const playSpy = vi.fn(async () => undefined);
		const pauseSpy = vi.fn();
		HTMLMediaElement.prototype.play = playSpy;
		HTMLMediaElement.prototype.pause = pauseSpy;
		HTMLMediaElement.prototype.load = vi.fn();
		localStorage.setItem("mlfcic-calm-mode", "true");

		const { container } = render(
			<CalmModeProvider>
				<SmartMedia
					src="https://res.cloudinary.com/demo/video/upload/v1/session.mp4"
					alt="Sensory Session"
					videoMode="ambient"
				/>
			</CalmModeProvider>,
		);

		await waitFor(() => {
			expect(pauseSpy).toHaveBeenCalled();
		});
		expect(container.querySelectorAll("button")).toHaveLength(0);
	});

	it("renders SmartMedia video card thumbnails with Video badge and zero interactive buttons inside Links", async () => {
		const playSpy = vi.fn(async () => undefined);
		HTMLMediaElement.prototype.play = playSpy;
		HTMLMediaElement.prototype.pause = vi.fn();
		HTMLMediaElement.prototype.load = vi.fn();

		const { container } = render(
			<SmartMedia
				src="https://res.cloudinary.com/demo/video/upload/v1/card-video.mp4"
				alt="Family Workshop"
				videoMode="card"
			/>,
		);

		await waitFor(() => {
			expect(playSpy).toHaveBeenCalled();
		});
		expect(screen.getByText("Video")).toBeInTheDocument();
		expect(container.querySelectorAll("button")).toHaveLength(0);
	});

	it("keeps SectionEditor input DOM nodes mounted without losing focus when editing item titles/questions", () => {
		render(<FaqEditorHarness />);
		const input = screen.getByDisplayValue("Do we need a diagnosis?") as HTMLInputElement;
		input.focus();
		expect(document.activeElement).toBe(input);

		fireEvent.change(input, { target: { value: "Do we need a formal diagnosis first?" } });
		expect(document.activeElement).toBe(input);
		expect(input.value).toBe("Do we need a formal diagnosis first?");
	});

	it("renders Pillar Wheel background image or video cleanly when imageUrl is configured", async () => {
		const playSpy = vi.fn(async () => undefined);
		HTMLMediaElement.prototype.play = playSpy;
		HTMLMediaElement.prototype.pause = vi.fn();
		HTMLMediaElement.prototype.load = vi.fn();

		const { container } = render(
			<CalmModeProvider>
				<PillarsValuesSection
					data={{
						sectionType: "pillar_wheel",
						heading: "How Children Thrive",
						pillars: [
							{
								title: "Belonging",
								tag: "Core Value",
								description: "Every child is welcomed.",
								imageUrl: "https://res.cloudinary.com/demo/video/upload/v1/belonging.mov",
							},
						],
					}}
				/>
			</CalmModeProvider>,
		);

		await waitFor(() => {
			expect(playSpy).toHaveBeenCalled();
		});
		const video = container.querySelector("video");
		expect(video).not.toBeNull();
		expect(video?.querySelector("source")?.getAttribute("src")).toContain("f_mp4,vc_h264,q_auto");
	});
});
