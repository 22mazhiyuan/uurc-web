export const APP_PACKAGE = "com.netease.uuremote";
export const API_BASE = "https://api.nrd.nie.163.com";
export const API_HOST = "api.nrd.nie.163.com";
export const VERSION_CODE = "452000";
export const VERSION_NAME = "4.52.0";
export const APP_SIGNING_KEY = "alWiSzXZTLu3WfFnw13uBru3";

/** 页面随每个信令请求带上的会话 ID，让 Worker 把不同页面的信令连接隔离开。 */
export const SIGNAL_SESSION_HEADER = "X-UURC-Session";

export function isSignalSessionId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9-]{16,64}$/.test(value);
}

export const DEVICE_GROUPS_PATH = "/api/v1/device/groups/of/my";
