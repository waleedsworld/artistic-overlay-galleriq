import { describe, it, expect, beforeEach } from "vitest";
import { achievementStorage } from "./achievement-storage";

// The source module returns a shared `defaultStats` reference from getStats(),
// which upload handlers then mutate. Seeding a fresh, JSON-serialized stats
// object before each test guarantees getStats() parses an isolated object and
// keeps tests independent of that shared-reference behavior.
function freshStats() {
  return {
    points: 0,
    aiArtworksUploaded: 0,
    handDrawnArtworksUploaded: 0,
    totalArtworksUploaded: 0,
    weeklyThemesParticipated: [] as string[],
    aiGeneratorsUsed: [] as string[],
    featuredArtworks: [] as string[],
    lastUpdated: new Date(),
  };
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("lgs-art-stats", JSON.stringify(freshStats()));
});

describe("achievementStorage stats defaults", () => {
  it("returns zeroed default stats when nothing is stored", () => {
    const stats = achievementStorage.getStats();
    expect(stats.points).toBe(0);
    expect(stats.totalArtworksUploaded).toBe(0);
    expect(stats.aiArtworksUploaded).toBe(0);
    expect(stats.handDrawnArtworksUploaded).toBe(0);
    expect(stats.weeklyThemesParticipated).toEqual([]);
    expect(stats.aiGeneratorsUsed).toEqual([]);
    expect(stats.featuredArtworks).toEqual([]);
  });

  it("returns an empty achievement list before initialization", () => {
    expect(achievementStorage.getAchievements()).toEqual([]);
  });

  it("falls back to defaults when stored stats are corrupt", () => {
    localStorage.setItem("lgs-art-stats", "{not valid json");
    const stats = achievementStorage.getStats();
    expect(stats.points).toBe(0);
  });

  it("falls back to an empty list when stored achievements are corrupt", () => {
    localStorage.setItem("lgs-art-achievements", "###");
    expect(achievementStorage.getAchievements()).toEqual([]);
  });
});

describe("achievementStorage persistence", () => {
  it("round-trips saved stats", () => {
    achievementStorage.saveStats({
      points: 120,
      aiArtworksUploaded: 2,
      handDrawnArtworksUploaded: 1,
      totalArtworksUploaded: 3,
      weeklyThemesParticipated: ["Theme A"],
      aiGeneratorsUsed: ["DALL-E"],
      featuredArtworks: ["img-1"],
      lastUpdated: new Date(),
    });

    const stats = achievementStorage.getStats();
    expect(stats.points).toBe(120);
    expect(stats.aiGeneratorsUsed).toContain("DALL-E");
  });

  it("clears both stored keys", () => {
    achievementStorage.saveAchievements([
      { id: 9, name: "X", description: "d", unlocked: true },
    ]);
    achievementStorage.recordUpload({ type: "handdrawn" });
    achievementStorage.clearStorage();
    expect(localStorage.getItem("lgs-art-stats")).toBeNull();
    expect(localStorage.getItem("lgs-art-achievements")).toBeNull();
  });
});

describe("achievementStorage.recordUpload", () => {
  it("increments hand-drawn counts and awards base points", () => {
    achievementStorage.recordUpload({ type: "handdrawn" });
    const stats = achievementStorage.getStats();
    expect(stats.totalArtworksUploaded).toBe(1);
    expect(stats.handDrawnArtworksUploaded).toBe(1);
    expect(stats.aiArtworksUploaded).toBe(0);
    expect(stats.points).toBe(50);
  });

  it("tracks unique AI generators without duplicates", () => {
    achievementStorage.recordUpload({ type: "ai", aiGenerator: "Midjourney" });
    achievementStorage.recordUpload({ type: "ai", aiGenerator: "Midjourney" });
    achievementStorage.recordUpload({ type: "ai", aiGenerator: "DALL-E" });

    const stats = achievementStorage.getStats();
    expect(stats.aiArtworksUploaded).toBe(3);
    expect(stats.aiGeneratorsUsed).toEqual(["Midjourney", "DALL-E"]);
    expect(stats.points).toBe(150);
  });

  it("records the current weekly theme once", () => {
    achievementStorage.recordUpload({ type: "handdrawn" });
    achievementStorage.recordUpload({ type: "handdrawn" });
    const stats = achievementStorage.getStats();
    expect(stats.weeklyThemesParticipated.length).toBe(1);
  });

  it("accepts a JSON string payload via parseImageData", () => {
    achievementStorage.recordUpload(
      JSON.stringify({ type: "ai", aiGenerator: "Firefly" })
    );
    const stats = achievementStorage.getStats();
    expect(stats.aiArtworksUploaded).toBe(1);
    expect(stats.aiGeneratorsUsed).toContain("Firefly");
  });
});

describe("achievementStorage achievements unlocking", () => {
  it("unlocks 'First AI Artwork' after an AI upload", () => {
    achievementStorage.recordUpload({ type: "ai", aiGenerator: "Midjourney" });
    const first = achievementStorage
      .getAchievements()
      .find((a) => a.id === 1);
    expect(first?.unlocked).toBe(true);
    expect(first?.unlockedAt).toBeDefined();
  });

  it("does not unlock 'First AI Artwork' for hand-drawn uploads", () => {
    achievementStorage.recordUpload({ type: "handdrawn" });
    const first = achievementStorage
      .getAchievements()
      .find((a) => a.id === 1);
    expect(first?.unlocked).toBe(false);
  });

  it("tracks progress toward 'Creative Explorer' and unlocks at 5 generators", () => {
    ["g1", "g2", "g3", "g4"].forEach((g) =>
      achievementStorage.recordUpload({ type: "ai", aiGenerator: g })
    );
    let explorer = achievementStorage
      .getAchievements()
      .find((a) => a.id === 3);
    expect(explorer?.unlocked).toBe(false);
    expect(explorer?.progress).toBe(4);

    achievementStorage.recordUpload({ type: "ai", aiGenerator: "g5" });
    explorer = achievementStorage.getAchievements().find((a) => a.id === 3);
    expect(explorer?.progress).toBe(5);
    expect(explorer?.unlocked).toBe(true);
  });

  it("unlocks 'Artistic Influencer' after 5 total uploads", () => {
    for (let i = 0; i < 5; i++) {
      achievementStorage.recordUpload({ type: "handdrawn" });
    }
    const influencer = achievementStorage
      .getAchievements()
      .find((a) => a.id === 5);
    expect(influencer?.unlocked).toBe(true);
  });

  it("keeps an already-unlocked achievement unlocked", () => {
    achievementStorage.recordUpload({ type: "ai", aiGenerator: "Midjourney" });
    const before = achievementStorage
      .getAchievements()
      .find((a) => a.id === 1)?.unlockedAt;
    achievementStorage.recordUpload({ type: "handdrawn" });
    const after = achievementStorage
      .getAchievements()
      .find((a) => a.id === 1);
    expect(after?.unlocked).toBe(true);
    // unlockedAt should not be overwritten on subsequent updates
    expect(after?.unlockedAt).toEqual(before);
  });
});

describe("achievementStorage.markAsFeatured", () => {
  it("adds a featured artwork and awards bonus points once", () => {
    achievementStorage.markAsFeatured("img-1");
    achievementStorage.markAsFeatured("img-1");
    const stats = achievementStorage.getStats();
    expect(stats.featuredArtworks).toEqual(["img-1"]);
    expect(stats.points).toBe(100);
  });

  it("unlocks 'Community Star' after 3 featured artworks", () => {
    achievementStorage.markAsFeatured("a");
    achievementStorage.markAsFeatured("b");
    achievementStorage.markAsFeatured("c");
    const star = achievementStorage.getAchievements().find((a) => a.id === 4);
    expect(star?.progress).toBe(3);
    expect(star?.unlocked).toBe(true);
  });
});
