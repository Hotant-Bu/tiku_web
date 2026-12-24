// 与后端实体对应的 TypeScript 类型定义
// `| null` 对应 Rust 的 Option<T> 与数据库 NULL

/** 地区 */
export interface Region {
  id: number;
  country: string | null;
  province: string | null;
  city: string | null;
  district: string | null;
}

/** 试题标签（五层模块体系） */
export interface Question {
  id: number;
  one_module: string | null;
  two_module: string | null;
  three_module: string | null;
  four_module: string | null;
  five_module: string | null;
  module_code: string | null;
}

/** 试卷 */
export interface Paper {
  id: number;
  school_phase: string | null;
  grade: string | null;
  school_year_start: number | null;
  school_year_end: number | null;
  school_term: string | null;
  subject: string | null;
}

/** 试卷详情（含聚合的试题与地区） */
export interface PaperDetail extends Paper {
  questions: Question[];
  regions: Region[];
}

/** 试卷-试题关联 */
export interface PaperQuestionRel {
  id: number;
  paper_id: number | null;
  question_id: number | null;
}

/** 试卷标签 */
export interface PaperTag {
  id: number;
  tag_name: string | null;
}

/** 题目标签（树形层级：parent_tag_id=0 表示顶级） */
export interface QuestionTag {
  id: number;
  tag_name: string | null;
  parent_tag_id: number;
}

/** 试卷-地区关联 */
export interface PaperRegionRel {
  id: number;
  paper_id: number | null;
  region_id: number | null;
}
