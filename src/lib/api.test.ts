import { describe, it, expect, vi, beforeEach } from "vitest";

const { get, post, put, use } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  use: vi.fn(),
}));

vi.mock("axios", () => ({
  default: {
    create: () => ({
      get,
      post,
      put,
      interceptors: { response: { use } },
    }),
  },
}));

// Import after the mock is registered so the module picks up the mocked axios.
import { api } from "./api";

beforeEach(() => {
  get.mockReset();
  post.mockReset();
  put.mockReset();
});

describe("api.getImageById", () => {
  it("builds an absolute image URL from an id", () => {
    expect(api.getImageById("abc123")).toBe(
      "https://imageprocessing.applytocollege.pk/image/abc123"
    );
  });
});

describe("api.uploadImage", () => {
  it("posts form data to /upload and returns the response body", async () => {
    post.mockResolvedValue({ data: { id: "new-id" } });
    const fd = new FormData();
    fd.append("image", new File(["x"], "art.png", { type: "image/png" }));

    const result = await api.uploadImage(fd);

    expect(post).toHaveBeenCalledWith("/upload", fd);
    expect(result).toEqual({ id: "new-id" });
  });

  it("propagates errors from the upload request", async () => {
    post.mockRejectedValue(new Error("network down"));
    await expect(api.uploadImage(new FormData())).rejects.toThrow(
      "network down"
    );
  });
});

describe("api.getUnmarkedImage", () => {
  it("requests /unmarked and returns the data", async () => {
    get.mockResolvedValue({ data: { id: "u1" } });
    const result = await api.getUnmarkedImage();
    expect(get).toHaveBeenCalledWith("/unmarked");
    expect(result).toEqual({ id: "u1" });
  });
});

describe("api.markImage", () => {
  it("puts the marking flag to /mark/:id", async () => {
    put.mockResolvedValue({ data: { ok: true } });
    const result = await api.markImage("42", true);
    expect(put).toHaveBeenCalledWith("/mark/42", { marking: true });
    expect(result).toEqual({ ok: true });
  });
});

describe("api.getImages", () => {
  it("passes the marking filter as a query param", async () => {
    get.mockResolvedValue({ data: [{ id: "1" }] });
    const result = await api.getImages("true");
    expect(get).toHaveBeenCalledWith("/images", { params: { marking: "true" } });
    expect(result).toEqual([{ id: "1" }]);
  });

  it("omits params when no filter is provided", async () => {
    get.mockResolvedValue({ data: [] });
    await api.getImages();
    expect(get).toHaveBeenCalledWith("/images", { params: undefined });
  });

  it("returns an empty array when the API does not return an array", async () => {
    get.mockResolvedValue({ data: { unexpected: true } });
    const result = await api.getImages();
    expect(result).toEqual([]);
  });
});
