import { CircleStop, LoaderCircle } from "lucide-react";

import type { RemoteControlPageProps } from "../app/remoteControlPageProps.js";
import { formatRemoteLinkStatus } from "../remote/remoteControlUiModel.js";
import { StatusPill } from "./StatusPill.js";

export function RemoteControlTopbar({
  browserRemoteState,
  busy,
  canDisconnectRemote,
  onReturnToDevices,
  onStopSignalGateway,
  selectedDevice,
  selectedTargetLabel,
  signalGatewayDisplay,
  signalReadiness,
}: Pick<
  RemoteControlPageProps,
  | "browserRemoteState"
  | "busy"
  | "canDisconnectRemote"
  | "onReturnToDevices"
  | "onStopSignalGateway"
  | "selectedDevice"
  | "selectedTargetLabel"
  | "signalGatewayDisplay"
  | "signalReadiness"
>) {
  const answered = browserRemoteState.stage === "connected";
  const transportStatus = browserRemoteState.transport?.status;
  const pillState =
    !answered || transportStatus === "connecting" ? "idle" : transportStatus === "failed" ? "warn" : "ready";
  // 信令连上只说明能和 UU 服务器通信，不能写成“已连接”，否则被拒绝时看起来也像连上了。
  const pillLabel =
    browserRemoteState.stage === "idle"
      ? signalReadiness.checks.signalGatewayConnected
        ? "信令已连接"
        : signalGatewayDisplay
      : formatRemoteLinkStatus(browserRemoteState);

  return (
    <header className="control-topbar">
      <button className="secondary-button" onClick={onReturnToDevices} disabled={busy !== null}>
        返回设备列表
      </button>
      <div>
        <h1>{selectedDevice?.alias ?? selectedTargetLabel}</h1>
      </div>
      <div className="topbar-actions">
        <StatusPill state={pillState}>{pillLabel}</StatusPill>
        {canDisconnectRemote ? (
          <button
            className="danger-button"
            onClick={onStopSignalGateway}
            disabled={busy !== null}
            title="断开连接，释放设备占用"
          >
            {busy === "signal-stop" ? <LoaderCircle className="spin" size={17} /> : <CircleStop size={17} />}
            断开连接
          </button>
        ) : null}
      </div>
    </header>
  );
}
