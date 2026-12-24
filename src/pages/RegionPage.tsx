// 地区管理页面：对应 tk_region 表（国家/省/市/区县 四级）
import { Input } from "antd";
import CrudTable from "../components/CrudTable";
import { regionApi } from "../api";
import type { Region } from "../api/types";

export default function RegionPage() {
  return (
    <CrudTable<Region>
      title="地区"
      fetchList={regionApi.list}
      createItem={regionApi.create}
      updateItem={regionApi.update}
      removeItem={regionApi.remove}
      columns={[
        { title: "ID", dataIndex: "id", width: 80 },
        { title: "国家", dataIndex: "country" },
        { title: "省", dataIndex: "province" },
        { title: "市", dataIndex: "city" },
        { title: "区/县", dataIndex: "district" },
      ]}
      formFields={[
        { name: "country", label: "国家", control: <Input /> },
        { name: "province", label: "省", control: <Input /> },
        { name: "city", label: "市", control: <Input /> },
        { name: "district", label: "区/县", control: <Input /> },
      ]}
    />
  );
}
