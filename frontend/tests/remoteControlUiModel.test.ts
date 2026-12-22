// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import {
  buildRemoteDiagnosticsReport,
  createIdleBrowserRemoteState,
  formatInputChannel,
  toRemoteMousePosition,
} from "../src/remote/remoteControlUiModel.js";

describe("buildRemoteDiagnosticsReport", () => {
  it("explains the failure without leaking credentials or addresses", () => {
    const report = buildRemoteDiagnosticsReport({
      state: {
        ...createIdleBrowserRemoteState(),
        appControlId: "control-secret",
        stage: "connected",
        remoteTrackCount: 6,
        controlResult: {
          clientId: "client-secret",
          iceServers: [
            { urls: ["turn:relay.uu.example:3478?transport=udp", "turn:59.111.20.30:3478"], username: "turn-user", credential: "turn-pass" },
            { urls: "stun:[2408:8000::1]:3478" },
          ],
          subscriber: { country: "新加坡", isp: "Cloudflare" },
          publisher: { country: "中国", province: "天津", isp: "联通" },
        },
        transport: {
          status: "failed",
          everConnected: false,
          connectionState: "failed",
          iceConnectionState: "failed",
          localCandidates: { host: 2, srflx: 0, relay: 0 },
          remoteCandidates: { host: 0, srflx: 1, relay: 1 },
          iceServerCount: 2,
          turnOffered: true,
          failureReason: "udp_blocked",
        },
      },
      controlChannelState: "connecting",
      internationalConnect: false,
      retryCount: 2,
      routeLabel: "自动路径",
      userAgent: "TestBrowser/1.0",
      now: new Date("2026-12-22T04:00:00.000Z"),
    });

    expect(report).toContain("原因: udp_blocked 自动重试=2");
    expect(report).toContain("本机候选: 内网=2 公网=0 中转=0");
    expect(report).toContain("ICE 服务器: turn:relay.uu.example:3478?transport=udp, turn:59.111.x.x:3478, stun:[ipv6]:3478");
    expect(report).toContain("international_connect=false UU识别主控=新加坡/Cloudflare UU识别被控=中国/天津/联通");
    for (const secret of ["turn-user", "turn-pass", "59.111.20.30", "2408:8000", "control-secret", "client-secret"]) {
      expect(report).not.toContain(secret);
    }
  });
});

describe("formatInputChannel", () => {
  it("shows which wire format input is really sent in", () => {
    expect(formatInputChannel(undefined)).toBe("-");
    expect(formatInputChannel({ format: "desktop_json", targetPlatform: 1, sentCount: 12 })).toBe("桌面格式 · Windows · 已发送 12 条");
    expect(formatInputChannel({ format: "mobile_protobuf", sentCount: 3 })).toBe("移动端格式 · 平台未知 · 已发送 3 条");
  });
});

describe("toRemoteMousePosition", () => {
  it("maps against the active (primary) video, not the first hidden tile", () => {
    const stage = document.createElement("div");
    stage.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 500);

    // 第一个(隐藏)tile 分辨率与显示中的不同，用于暴露“取第一个 video”的偏移 bug。
    const hidden = document.createElement("video");
    defineVideoSize(hidden, 4000, 2000);
    const active = document.createElement("video");
    active.setAttribute("data-active", "true");
    defineVideoSize(active, 1000, 500);
    stage.append(hidden, active);

    const result = toRemoteMousePosition({
      clientX: 500,
      clientY: 250,
      currentTarget: stage as unknown as HTMLDivElement,
    });

    expect(result.surfaceWidth).toBe(1000);
    expect(result.surfaceHeight).toBe(500);
    expect(result.absX).toBe(500);
    expect(result.absY).toBe(250);
  });

  it("falls back to the first video when none is marked active", () => {
    const stage = document.createElement("div");
    stage.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600);
    const only = document.createElement("video");
    defineVideoSize(only, 1600, 1200);
    stage.append(only);

    const result = toRemoteMousePosition({
      clientX: 400,
      clientY: 300,
      currentTarget: stage as unknown as HTMLDivElement,
    });

    expect(result.surfaceWidth).toBe(1600);
    expect(result.surfaceHeight).toBe(1200);
  });
});

function defineVideoSize(video: HTMLVideoElement, width: number, height: number): void {
  Object.defineProperty(video, "videoWidth", { value: width, configurable: true });
  Object.defineProperty(video, "videoHeight", { value: height, configurable: true });
}
