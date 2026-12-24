// 题目标签管理页面：对应 question_tags 表（树形层级结构）
//
// parent_tag_id = 0 表示顶级标签；新增/编辑时通过 TreeSelect 逐级选择父级标签。
import { useEffect, useMemo, useState, type ComponentProps } from "react";
import { Input, TreeSelect } from "antd";
import type { DataNode } from "antd/es/tree";
import CrudTable from "../components/CrudTable";
import { questionTagApi } from "../api";
import type { QuestionTag } from "../api/types";

/** 把扁平标签列表构建为 TreeSelect 的树形数据；excludeId 用于编辑时排除自身及其子孙，防止形成环 */
function buildTree(tags: QuestionTag[], excludeId?: number): DataNode[] {
  const excluded = new Set<number>();
  if (excludeId !== undefined) {
    const childrenOf = new Map<number, number[]>();
    tags.forEach((t) => {
      const arr = childrenOf.get(t.parent_tag_id) ?? [];
      arr.push(t.id);
      childrenOf.set(t.parent_tag_id, arr);
    });
    const stack = [excludeId];
    while (stack.length) {
      const cur = stack.pop()!;
      if (excluded.has(cur)) continue;
      excluded.add(cur);
      (childrenOf.get(cur) ?? []).forEach((c) => stack.push(c));
    }
  }

  const nodeMap = new Map<number, DataNode & { children?: DataNode[] }>();
  const roots: DataNode[] = [];
  tags.forEach((t) => {
    if (excluded.has(t.id)) return;
    nodeMap.set(t.id, {
      value: t.id,
      title: t.tag_name ?? `#${t.id}`,
      children: [],
    });
  });
  tags.forEach((t) => {
    const node = nodeMap.get(t.id);
    if (!node) return;
    const parent = t.parent_tag_id !== 0 ? nodeMap.get(t.parent_tag_id) : undefined;
    if (parent) {
      (parent.children as DataNode[]).push(node);
    } else {
      roots.push(node);
    }
  });
  // 清理空 children，避免 antd 渲染出可展开的空箭头
  const clean = (nodes: DataNode[]) => {
    nodes.forEach((n) => {
      const children = (n as { children?: DataNode[] }).children;
      if (children && children.length === 0) {
        delete (n as { children?: DataNode[] }).children;
      } else if (children) {
        clean(children);
      }
    });
  };
  clean(roots);
  return roots;
}

export default function QuestionTagPage() {
  // 全量标签：用于构建父级树与表格中显示父级名称
  const [allTags, setAllTags] = useState<QuestionTag[]>([]);

  useEffect(() => {
    questionTagApi.all().then(setAllTags);
  }, []);

  // id -> tag 的映射：表格"父级标签"列显示直接父级名称
  const tagMap = useMemo(() => {
    const m = new Map<number, QuestionTag>();
    allTags.forEach((t) => m.set(t.id, t));
    return m;
  }, [allTags]);

  /** 直接父级标签名称；顶级或父级缺失时返回 null */
  const parentName = (tag: QuestionTag): string | null => {
    if (tag.parent_tag_id === 0) return null;
    const p = tagMap.get(tag.parent_tag_id);
    return p ? (p.tag_name ?? `#${p.id}`) : `#${tag.parent_tag_id}`;
  };

  return (
    <CrudTable<QuestionTag>
      title="题目标签"
      fetchList={questionTagApi.list}
      createItem={questionTagApi.create}
      updateItem={questionTagApi.update}
      removeItem={questionTagApi.remove}
      columns={[
        { title: "ID", dataIndex: "id", width: 80 },
        { title: "标签名称", dataIndex: "tag_name" },
        {
          title: "父级标签",
          key: "parent",
          render: (_: unknown, row: QuestionTag) => {
            const name = parentName(row);
            return name ? name : <em>顶级</em>;
          },
        },
      ]}
      formFields={[
        { name: "tag_name", label: "标签名称", control: <Input /> },
        {
          name: "parent_tag_id",
          label: "父级标签（不选则为顶级标签）",
          control: <ParentTagSelect allTags={allTags} />,
        },
      ]}
      // 编辑回填：parent_tag_id=0 时 TreeSelect 显示为空（即顶级）
      toFormValues={(row) => ({
        ...row,
        parent_tag_id: row.parent_tag_id === 0 ? undefined : row.parent_tag_id,
      })}
      // 提交归一化：未选择父级时提交 0（顶级），与数据库约定一致
      normalizeSubmit={(values) => ({
        ...values,
        parent_tag_id: values.parent_tag_id ?? 0,
      })}
      // 增删改成功后刷新全量标签（父级树与名称映射依赖它）
      onChanged={() => questionTagApi.all().then(setAllTags)}
    />
  );
}

/**
 * 父级标签选择器：TreeSelect 逐级展示层级，allowClear 对应"顶级标签"。
 * 注意：Form.Item 会把 value/onChange 注入到本组件，必须透传给 TreeSelect，
 * 否则表单 store 拿不到选中值（此前 parent_tag_id 恒为 0 的根因）。
 */
function ParentTagSelect({
  allTags,
  ...rest
}: { allTags: QuestionTag[] } & ComponentProps<typeof TreeSelect>) {
  const treeData = useMemo(() => buildTree(allTags), [allTags]);
  return (
    <TreeSelect
      {...rest}
      treeData={treeData}
      allowClear
      treeDefaultExpandAll
      placeholder="选择父级标签（不选为顶级）"
      treeNodeFilterProp="title"
    />
  );
}
