// React 应用入口
// createRoot：React 18+ 的并发渲染入口 API（替代旧的 ReactDOM.render）
import { createRoot } from "react-dom/client";
import { ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN"; // antd 中文语言包（日历、分页等内置文案中文化）
import App from "./App";
import "antd/dist/reset.css"; // antd 5 的全局样式重置（CSS-in-JS 体系下手动引入 reset）

// StrictMode：开发模式下帮助发现副作用问题的辅助组件（会双调用渲染函数）
import { StrictMode } from "react";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* ConfigProvider：antd 全局配置上下文，统一设置语言、主题等 */}
    <ConfigProvider locale={zhCN}>
      <App />
    </ConfigProvider>
  </StrictMode>
);
