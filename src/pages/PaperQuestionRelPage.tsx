// 试卷-试题关联管理页面：对应 paper_question_relationship 表
// 提供下拉选择（试卷 ID、试题标签文本）而非手填 ID，降低出错率
import { useEffect, useState } from "react";
import { Select } from "antd";
import CrudTable from "../components/CrudTable";
import { paperQuestionApi, paperApi, questionApi } from "../api";
import type { Paper, PaperQuestionRel, Question } from "../api/types";

export default function PaperQuestionRelPage() {
  // 下拉选项数据：全量试卷与试题标签（数据量大时应改为远程搜索）
  const [papers, setPapers] = useState<Paper[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    // 组件挂载时拉取选项；paperApi 无 all 接口，用大 page_size 近似全量
    paperApi.list({ page: 1, page_size: 200 }).then((r) => setPapers(r.list));
    questionApi.all().then(setQuestions);
  }, []);

  // 试卷下拉显示格式：#id 科目/学段/年级
  const paperOptions = papers.map((p) => ({
    value: p.id,
    label: `#${p.id} ${[p.subject, p.school_phase, p.grade].filter(Boolean).join("/")}`,
  }));
  // 试题下拉显示格式：#id 一级/二级/三级模块
  const questionOptions = questions.map((q) => ({
    value: q.id,
    label: `#${q.id} ${[q.one_module, q.two_module, q.three_module].filter(Boolean).join("/")}${q.module_code ? ` [${q.module_code}]` : ""}`,
  }));

  return (
    <CrudTable<PaperQuestionRel>
      title="试卷-试题关联"
      fetchList={paperQuestionApi.list}
      createItem={paperQuestionApi.create}
      updateItem={paperQuestionApi.update}
      removeItem={paperQuestionApi.remove}
      columns={[
        { title: "ID", dataIndex: "id", width: 100 },
        { title: "试卷ID", dataIndex: "paper_id" },
        { title: "试题ID", dataIndex: "question_id" },
      ]}
      formFields={[
        {
          name: "paper_id",
          label: "试卷",
          // showSearch + optionFilterProp="label"：支持下拉内按文本搜索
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
          name: "question_id",
          label: "试题标签",
          control: (
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="选择试题"
              options={questionOptions}
            />
          ),
        },
      ]}
    />
  );
}
