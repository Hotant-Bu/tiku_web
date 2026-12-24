// 试卷-地区关联管理页面：对应 paper_region_relationship 表
import { useEffect, useState } from "react";
import { Select } from "antd";
import CrudTable from "../components/CrudTable";
import { paperRegionApi, paperApi, regionApi } from "../api";
import type { Paper, PaperRegionRel, Region } from "../api/types";

export default function PaperRegionRelPage() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);

  useEffect(() => {
    paperApi.list({ page: 1, page_size: 200 }).then((r) => setPapers(r.list));
    regionApi.all().then(setRegions);
  }, []);

  const paperOptions = papers.map((p) => ({
    value: p.id,
    label: `#${p.id} ${[p.subject, p.school_phase, p.grade].filter(Boolean).join("/")}`,
  }));
  const regionOptions = regions.map((r) => ({
    value: r.id,
    label: `#${r.id} ${[r.country, r.province, r.city, r.district].filter(Boolean).join("/")}`,
  }));

  return (
    <CrudTable<PaperRegionRel>
      title="试卷-地区关联"
      fetchList={paperRegionApi.list}
      createItem={paperRegionApi.create}
      updateItem={paperRegionApi.update}
      removeItem={paperRegionApi.remove}
      columns={[
        { title: "ID", dataIndex: "id", width: 100 },
        { title: "试卷ID", dataIndex: "paper_id" },
        { title: "地区ID", dataIndex: "region_id" },
      ]}
      formFields={[
        {
          name: "paper_id",
          label: "试卷",
          control: (
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="选择试卷"
              options={paperOptions}
            />
          ),
        },
        {
          name: "region_id",
          label: "地区",
          control: (
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="选择地区"
              options={regionOptions}
            />
          ),
        },
      ]}
    />
  );
}
