// 试题标签管理页面：对应 tk_questions 表（五层模块/知识点/考法体系）
import { Input } from "antd";
import CrudTable from "../components/CrudTable";
import { questionApi } from "../api";
import type { Question } from "../api/types";

export default function QuestionPage() {
  return (
    <CrudTable<Question>
      title="试题标签"
      fetchList={questionApi.list}
      createItem={questionApi.create}
      updateItem={questionApi.update}
      removeItem={questionApi.remove}
      columns={[
        { title: "ID", dataIndex: "id", width: 80 },
        { title: "一级模块", dataIndex: "one_module" },
        { title: "二级模块", dataIndex: "two_module" },
        { title: "三级模块(知识点)", dataIndex: "three_module" },
        { title: "四层(考法)", dataIndex: "four_module" },
        { title: "五层(更细做法)", dataIndex: "five_module" },
        { title: "模块代码", dataIndex: "module_code" },
      ]}
      formFields={[
        { name: "one_module", label: "一级模块", control: <Input /> },
        { name: "two_module", label: "二级模块", control: <Input /> },
        { name: "three_module", label: "三级模块(知识点)", control: <Input /> },
        { name: "four_module", label: "四层(考法)", control: <Input /> },
        { name: "five_module", label: "五层(更细做法)", control: <Input /> },
        { name: "module_code", label: "模块代码", control: <Input /> },
      ]}
    />
  );
}
