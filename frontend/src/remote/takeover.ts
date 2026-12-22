// 接管会让 UU 通知原控制端退出，但它要在下一次轮询（约 1.5 秒加网络往返）时才会真正放手。
// 在那之前就连上去，被控端会认为控制权还在对方手里，新连接只有画面、没有控制。
const PREVIOUS_CONTROLLER_EXIT_MS = 3000;

export function waitForPreviousController(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, PREVIOUS_CONTROLLER_EXIT_MS));
}
