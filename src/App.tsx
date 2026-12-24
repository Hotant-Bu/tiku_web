// 应用根组件：左侧菜单 + 右侧内容区的经典后台管理布局
//
// 路由方案：react-router-dom v7
//   - BrowserRouter：基于 HTML5 history API 的路由（URL 无 #）
//   - useRoutes / Routes+Route：声明式路由配置
import { Layout, Menu } from "antd";
import { Link, Route, Routes, useLocation } from "react-router-dom";
import { BrowserRouter } from "react-router-dom";
import RegionPage from "./pages/RegionPage";
import QuestionPage from "./pages/QuestionPage";
import PaperPage from "./pages/PaperPage";
import PaperQuestionRelPage from "./pages/PaperQuestionRelPage";
import PaperRegionRelPage from "./pages/PaperRegionRelPage";
import PaperTagPage from "./pages/PaperTagPage";
import QuestionTagPage from "./pages/QuestionTagPage";

const { Sider, Header, Content } = Layout;

// 侧边导航菜单项，key 与路由 path 对应
const menuItems = [
  { key: "/regions", label: <Link to="/regions">地区管理</Link> },
  { key: "/questions", label: <Link to="/questions">试题标签管理</Link> },
  { key: "/papers", label: <Link to="/papers">试卷管理</Link> },
  {
    key: "/paper-questions",
    label: <Link to="/paper-questions">试卷-试题关联</Link>,
  },
  {
    key: "/paper-regions",
    label: <Link to="/paper-regions">试卷-地区关联</Link>,
  },
  { key: "/paper-tags", label: <Link to="/paper-tags">试卷标签</Link> },
  { key: "/question-tags", label: <Link to="/question-tags">题目标签</Link> },
];

function Shell() {
  // useLocation：获取当前 URL，用于高亮当前菜单项
  const location = useLocation();
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider theme="dark">
        <div
          style={{
            color: "#fff",
            padding: 16,
            fontWeight: 700,
            fontSize: 16,
          }}
        >
          题库管理系统
        </div>
        <Menu
          theme="dark"
          mode="inline"
          // selectedKeys 控制高亮；默认打开 /regions
          selectedKeys={[location.pathname === "/" ? "/regions" : location.pathname]}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header style={{ background: "#fff", padding: "0 24px" }}>
          <strong>试卷 / 试题标签管理</strong>
        </Header>
        <Content style={{ padding: 24 }}>
          {/* Routes：URL 与页面组件的映射表 */}
          <Routes>
            <Route path="/" element={<RegionPage />} />
            <Route path="/regions" element={<RegionPage />} />
            <Route path="/questions" element={<QuestionPage />} />
            <Route path="/papers" element={<PaperPage />} />
            <Route path="/paper-questions" element={<PaperQuestionRelPage />} />
            <Route path="/paper-regions" element={<PaperRegionRelPage />} />
            <Route path="/paper-tags" element={<PaperTagPage />} />
            <Route path="/question-tags" element={<QuestionTagPage />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
}
