// 试卷管理页面：对应 tk_paper 表
// 特色：支持按试卷查看其聚合详情（关联的试题与地区）
import { useState } from "react";
import { Button, Descriptions, Drawer, Input, InputNumber, List, Select } from "antd";
import CrudTable from "../components/CrudTable";
import { paperApi } from "../api";
import type { Paper, PaperDetail } from "../api/types";

export default function PaperPage() {
  // Drawer 抽屉：antd 的侧边滑出面板，用于展示试卷详情
  const [detail, setDetail] = useState<PaperDetail | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const showDetail = async (id: number) => {
    const d = await paperApi.detail(id);
    setDetail(d);
    setDrawerOpen(true);
  };

  return (
    <>
      <CrudTable<Paper>
        title="试卷"
        fetchList={paperApi.list}
        createItem={paperApi.create}
        updateItem={paperApi.update}
        removeItem={paperApi.remove}
        columns={[
          { title: "ID", dataIndex: "id", width: 70 },
          { title: "地区ID", dataIndex: "region_id", width: 80 },
          { title: "学段", dataIndex: "school_phase" },
          { title: "年级", dataIndex: "grade" },
          { title: "学年开始", dataIndex: "school_year_start" },
          { title: "学年结束", dataIndex: "school_year_end" },
          { title: "学期", dataIndex: "school_term" },
          { title: "科目", dataIndex: "subject" },
          {
            title: "详情",
            key: "_detail",
            width: 90,
            render: (_, row) => (
              <Button type="link" size="small" onClick={() => showDetail(row.id)}>
                查看
              </Button>
            ),
          },
        ]}
        formFields={[
          { name: "region_id", label: "地区ID", control: <InputNumber style={{ width: "100%" }} /> },
          {
            name: "school_phase",
            label: "学段",
            control: (
              <Select
                allowClear
                options={["小学", "初中", "高中"].map((v) => ({ value: v, label: v }))}
              />
            ),
          },
          { name: "grade", label: "年级", control: <Input /> },
          { name: "school_year_start", label: "学年开始年份", control: <InputNumber style={{ width: "100%" }} /> },
          { name: "school_year_end", label: "学年结束年份", control: <InputNumber style={{ width: "100%" }} /> },
          {
            name: "school_term",
            label: "学期",
            control: (
              <Select
                allowClear
                options={["第一学期", "第二学期"].map((v) => ({ value: v, label: v }))}
              />
            ),
          },
          { name: "subject", label: "科目", control: <Input /> },
        ]}
      />

      {/* 试卷详情抽屉：展示试卷基本信息 + 关联试题 + 关联地区 */}
      <Drawer
        title={`试卷详情 #${detail?.id ?? ""}`}
        width={560}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        {detail && (
          <>
            <Descriptions column={2} bordered size="small">
              <Descriptions.Item label="学段">{detail.school_phase ?? "-"}</Descriptions.Item>
              <Descriptions.Item label="年级">{detail.grade ?? "-"}</Descriptions.Item>
              <Descriptions.Item label="学年">
                {detail.school_year_start ?? "-"} ~ {detail.school_year_end ?? "-"}
              </Descriptions.Item>
              <Descriptions.Item label="学期">{detail.school_term ?? "-"}</Descriptions.Item>
              <Descriptions.Item label="科目">{detail.subject ?? "-"}</Descriptions.Item>
              <Descriptions.Item label="地区ID">{detail.region_id ?? "-"}</Descriptions.Item>
            </Descriptions>

            <h4 style={{ marginTop: 24 }}>关联试题（{detail.questions.length}）</h4>
            <List
              size="small"
              bordered
              dataSource={detail.questions}
              renderItem={(q) => (
                <List.Item>
                  #{q.id} {[q.one_module, q.two_module, q.three_module, q.four_module, q.five_module]
                    .filter(Boolean)
                    .join(" / ") || "(无标签)"}
                </List.Item>
              )}
            />

            <h4 style={{ marginTop: 24 }}>关联地区（{detail.regions.length}）</h4>
            <List
              size="small"
              bordered
              dataSource={detail.regions}
              renderItem={(r) => (
                <List.Item>
                  #{r.id} {[r.country, r.province, r.city, r.district].filter(Boolean).join(" / ")}
                </List.Item>
              )}
            />
          </>
        )}
      </Drawer>
    </>
  );
}
