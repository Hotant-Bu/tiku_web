// 通用 CRUD 表格组件（泛型组件，TypeScript Generics）
//
// 设计模式 —— 配置化表格：
//   不同业务表的页面结构高度相似（搜索 + 表格 + 新增/编辑弹窗 + 删除确认），
//   把差异抽象为"列定义(columns)"和"表单字段(formItems)"两份配置传入，
//   通用逻辑（分页状态、加载状态、弹窗开关、提交/删除请求）在此统一实现，
//   避免每个页面重复约 200 行样板代码。
import { useCallback, useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Space,
  Table,
} from "antd";
import type { TableProps } from "antd";
import type { ReactNode } from "react";
import type { PageResult } from "../api/http";

/** 表单字段配置：name 对应后端字段名，render 返回具体表单控件 */
export interface FormField {
  /** 字段名（提交到后端的 JSON key） */
  name: string;
  /** 表单标签 */
  label: string;
  /** 该字段的输入控件，如 <Input /> <Select /> <InputNumber /> */
  control: ReactNode;
}

export interface CrudTableProps<T extends { id: number }> {
  /** 页面标题 */
  title: string;
  /** antd Table 列定义（含操作列之外的列；操作列由本组件统一追加） */
  columns: TableProps<T>["columns"];
  /** 弹窗表单字段 */
  formFields: FormField[];
  /** 查询列表 API（需返回 { list, total }） */
  fetchList: (params: {
    page: number;
    page_size: number;
    keyword?: string;
  }) => Promise<PageResult<T>>;
  /** 新增 API */
  createItem: (data: Record<string, unknown>) => Promise<unknown>;
  /** 更新 API */
  updateItem: (id: number, data: Record<string, unknown>) => Promise<unknown>;
  /** 删除 API */
  removeItem: (id: number) => Promise<unknown>;
  /** 编辑时把行数据转换为表单初始值（默认直接用行数据） */
  toFormValues?: (row: T) => Record<string, unknown>;
  /** 额外的搜索区右侧内容（如"试卷详情"按钮等） */
  toolbarExtra?: ReactNode;
  /** 数据变更（新增/编辑/删除成功）后的回调，用于刷新页面级的辅助数据（如下拉选项） */
  onChanged?: () => void;
  /** 提交前对表单值做归一化处理（如把 undefined 转为 0），返回处理后的提交体 */
  normalizeSubmit?: (values: Record<string, unknown>) => Record<string, unknown>;
}

export default function CrudTable<T extends { id: number }>({
  title,
  columns,
  formFields,
  fetchList,
  createItem,
  updateItem,
  removeItem,
  toFormValues,
  toolbarExtra,
  onChanged,
  normalizeSubmit,
}: CrudTableProps<T>) {
  const [form] = Form.useForm(); // antd 表单实例：取值/赋值/校验
  const [data, setData] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [keyword, setKeyword] = useState("");
  // 弹窗状态：editing 为 null 表示"新增"，否则为"编辑"的行数据
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [saving, setSaving] = useState(false);

  // 加载数据；useCallback 缓存函数引用，配合 useEffect 依赖项使用
  const load = useCallback(
    async (p = page, ps = pageSize, kw = keyword) => {
      setLoading(true);
      try {
        const res = await fetchList({
          page: p,
          page_size: ps,
          keyword: kw || undefined,
        });
        setData(res.list);
        setTotal(res.total);
      } finally {
        setLoading(false);
      }
    },
    [page, pageSize, keyword, fetchList]
  );

  // 组件挂载及分页参数变化时自动请求（React 副作用钩子）
  useEffect(() => {
    load();
  }, [load]);

  // ===== 弹窗操作 =====
  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (row: T) => {
    setEditing(row);
    setModalOpen(true);
  };

  // 提交表单：validateFields 触发 antd 校验规则，通过后得到字段值对象
  const handleSubmit = async () => {
    const raw = await form.validateFields();
    const values = normalizeSubmit ? normalizeSubmit(raw) : raw;
    setSaving(true);
    try {
      if (editing) {
        await updateItem(editing.id, values);
        message.success("更新成功");
      } else {
        await createItem(values);
        message.success("新增成功");
      }
      setModalOpen(false);
      load();
      onChanged?.();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await removeItem(id);
    message.success("删除成功");
    load();
    onChanged?.();
  };

  // 在传入列的基础上追加统一的"操作"列
  const finalColumns: TableProps<T>["columns"] = [
    ...(columns ?? []),
    {
      title: "操作",
      key: "_op",
      width: 160,
      render: (_: unknown, row: T) => (
        <Space>
          <Button type="link" size="small" onClick={() => openEdit(row)}>
            编辑
          </Button>
          {/* Popconfirm：antd 气泡确认框，防误删 */}
          <Popconfirm
            title="确认删除该记录？"
            onConfirm={() => handleDelete(row.id)}
          >
            <Button type="link" size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* 工具栏：关键字搜索 + 新增按钮 */}
      <Space style={{ marginBottom: 16 }} wrap>
        <Input.Search
          placeholder="关键字搜索"
          allowClear
          style={{ width: 240 }}
          onSearch={(v) => {
            setKeyword(v);
            setPage(1);
          }}
        />
        <Button type="primary" onClick={openCreate}>
          新增{title}
        </Button>
        {toolbarExtra}
      </Space>

      <Table<T>
        rowKey="id"
        loading={loading}
        columns={finalColumns}
        dataSource={data}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          showTotal: (t) => `共 ${t} 条`,
          // 分页受控：页码变化 -> 更新 state -> useEffect 触发重新加载
          onChange: (p, ps) => {
            setPage(p);
            setPageSize(ps);
          },
        }}
      />

      {/* 新增/编辑共用的弹窗表单 */}
      <Modal
        title={editing ? `编辑${title}` : `新增${title}`}
        open={modalOpen}
        confirmLoading={saving}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        destroyOnHidden
      >
        {/**
          * 编辑回填采用 initialValues（初始值）而非 setFieldsValue：
          * initialValues 在 Form.Item 首次挂载注册时生效，不受调用时机影响；
          * 配合 Modal 的 destroyOnHidden，每次打开弹窗表单都会整体重建，
          * 因此每次打开都会用当前行数据重新初始化。
          * 注意：initialValues 只在“挂载”那一刻读取，之后的变化不会生效，
          *       本场景（打开时回填）刚好符合。
          */}
        <Form
          form={form}
          layout="vertical"
          preserve={false}
          initialValues={
            editing ? (toFormValues ? toFormValues(editing) : editing) : {}
          }
        >
          {formFields.map((f) => (
            <Form.Item key={f.name} name={f.name} label={f.label}>
              {f.control}
            </Form.Item>
          ))}
        </Form>
      </Modal>
    </div>
  );
}
