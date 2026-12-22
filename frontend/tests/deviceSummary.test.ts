import { describe, expect, it } from "vitest";
import { flattenDeviceGroups, pickControllableDesktop, resolveInputPlatform } from "../src/devices/deviceSummary.js";

describe("device summaries", () => {
  it("flattens UU device group responses into typed sections", () => {
    const result = flattenDeviceGroups({
      data: {
        desktop_devices: [
          {
            device_id: "pc-1",
            alias: "Studio PC",
            controllable: "true",
            platform: 3,
            status: "CONNECTED",
            version_name: "4.19.1",
            app_flag: { control_mode: null },
            participants_info: [
              {
                client_id: "client-1",
                device_id: "phone-1",
                alias: "Phone",
                platform: 2,
                user_join_type: 1,
                controlled_time: 180,
                app_flag: { control_mode: "second_screen" },
              },
            ],
          },
        ],
        mobile_devices: [{ device_id: "phone-1", alias: "Phone" }],
        tv_devices: [],
      },
    });

    expect(result.desktopDevices[0]).toMatchObject({
      deviceId: "pc-1",
      alias: "Studio PC",
      controllable: true,
      platform: 3,
      status: "CONNECTED",
      versionName: "4.19.1",
      appFlag: { control_mode: null },
      participantsInfo: [
        {
          clientId: "client-1",
          deviceId: "phone-1",
          alias: "Phone",
          platform: 2,
          joinType: 1,
          controlledSeconds: 180,
          appFlag: { control_mode: "second_screen" },
        },
      ],
      raw: expect.any(Object),
    });
    expect(result.mobileDevices).toHaveLength(1);
    expect(result.tvDevices).toHaveLength(0);
  });

  it.each([
    { platform: 1, expected: 1 },
    { platform: 3, expected: 1 },
    { platform: undefined, expected: 1 },
    { platform: "windows", expected: 1 },
    { platform: 4, expected: 4 },
    { platform: "macOS", expected: 4 },
  ])("sends desktop input to every desktop device (platform: $platform)", ({ platform, expected }) => {
    const devices = flattenDeviceGroups({ data: { desktop_devices: [{ device_id: "pc-1", platform }] } });

    expect(resolveInputPlatform(devices, "pc-1")).toBe(expected);
  });

  it("keeps a handheld target's own platform", () => {
    const devices = flattenDeviceGroups({ data: { mobile_devices: [{ device_id: "phone-1", platform: 2 }] } });

    expect(resolveInputPlatform(devices, "phone-1")).toBe(2);
  });

  it("picks the first controllable desktop target", () => {
    const target = pickControllableDesktop([
      { deviceId: "pc-1", alias: "Offline", controllable: false, raw: {} },
      { deviceId: "pc-2", alias: "Ready", controllable: true, raw: {} },
    ]);

    expect(target?.deviceId).toBe("pc-2");
  });
});
