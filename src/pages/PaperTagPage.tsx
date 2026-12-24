// 试卷标签管理页面：对应 paper_tags 表
import { Input } from "antd";
import CrudTable from "../components/CrudTable";
import { paperTagApi } from "../api";
import type { PaperTag } from "../api/types";

export default function PaperTagPage() {
  return (
    <CrudTable<PaperTag>
      title="试卷标签"
      fetchList={paperTagApi.list}
      createItem={paperTagApi.create}
      updateItem={paperTagApi.update}
      removeItem={paperTagApi.remove}
      columns={[
        { title: "ID", dataIndex: "id", width: 80 },
        { title: "标签名称", dataIndex: "tag_name" },
      ]}
      formFields={[
        { name: "tag_name", label: "标签名称", control: <Input /> },
      ]}
    />
  );
}
