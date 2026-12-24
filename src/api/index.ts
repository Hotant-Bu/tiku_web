// API 层：把后端 REST 端点封装为函数，页面只调用这里，不直接碰 axios
import http from "./http";
import type { PageResult } from "./http";
import type {
  Paper,
  PaperDetail,
  PaperQuestionRel,
  PaperRegionRel,
  Question,
  Region,
} from "./types";

// ===== 通用分页参数 =====
export interface ListParams {
  page?: number;
  page_size?: number;
  keyword?: string;
}

// ===== 地区 =====
export const regionApi = {
  list: (p: ListParams) =>
    http.get<unknown, PageResult<Region>>("/regions", { params: p }),
  all: () => http.get<unknown, Region[]>("/regions/all"),
  create: (d: Partial<Region>) => http.post<unknown, Region>("/regions", d),
  update: (id: number, d: Partial<Region>) =>
    http.put<unknown, Region>(`/regions/${id}`, d),
  remove: (id: number) => http.delete<unknown, void>(`/regions/${id}`),
};

// ===== 试题标签 =====
export const questionApi = {
  list: (p: ListParams) =>
    http.get<unknown, PageResult<Question>>("/questions", { params: p }),
  all: () => http.get<unknown, Question[]>("/questions/all"),
  create: (d: Partial<Question>) =>
    http.post<unknown, Question>("/questions", d),
  update: (id: number, d: Partial<Question>) =>
    http.put<unknown, Question>(`/questions/${id}`, d),
  remove: (id: number) => http.delete<unknown, void>(`/questions/${id}`),
};

// ===== 试卷 =====
export const paperApi = {
  list: (p: ListParams) =>
    http.get<unknown, PageResult<Paper>>("/papers", { params: p }),
  detail: (id: number) => http.get<unknown, PaperDetail>(`/papers/${id}`),
  create: (d: Partial<Paper>) => http.post<unknown, Paper>("/papers", d),
  update: (id: number, d: Partial<Paper>) =>
    http.put<unknown, Paper>(`/papers/${id}`, d),
  remove: (id: number) => http.delete<unknown, void>(`/papers/${id}`),
};

// ===== 试卷-试题关联 =====
export const paperQuestionApi = {
  list: (p: ListParams & { paper_id?: number; question_id?: number }) =>
    http.get<unknown, PageResult<PaperQuestionRel>>("/paper-questions", {
      params: p,
    }),
  create: (d: Partial<PaperQuestionRel>) =>
    http.post<unknown, PaperQuestionRel>("/paper-questions", d),
  update: (id: number, d: Partial<PaperQuestionRel>) =>
    http.put<unknown, PaperQuestionRel>(`/paper-questions/${id}`, d),
  remove: (id: number) =>
    http.delete<unknown, void>(`/paper-questions/${id}`),
};

// ===== 试卷-地区关联 =====
export const paperRegionApi = {
  list: (p: ListParams & { paper_id?: number; region_id?: number }) =>
    http.get<unknown, PageResult<PaperRegionRel>>("/paper-regions", {
      params: p,
    }),
  create: (d: Partial<PaperRegionRel>) =>
    http.post<unknown, PaperRegionRel>("/paper-regions", d),
  update: (id: number, d: Partial<PaperRegionRel>) =>
    http.put<unknown, PaperRegionRel>(`/paper-regions/${id}`, d),
  remove: (id: number) => http.delete<unknown, void>(`/paper-regions/${id}`),
};

// ===== 试卷标签 =====
export const paperTagApi = {
  list: (p: ListParams) =>
    http.get<unknown, PageResult<PaperTag>>("/paper-tags", { params: p }),
  all: () => http.get<unknown, PaperTag[]>("/paper-tags/all"),
  create: (d: Partial<PaperTag>) => http.post<unknown, PaperTag>("/paper-tags", d),
  update: (id: number, d: Partial<PaperTag>) =>
    http.put<unknown, PaperTag>(`/paper-tags/${id}`, d),
  remove: (id: number) => http.delete<unknown, void>(`/paper-tags/${id}`),
};

// ===== 题目标签 =====
export const questionTagApi = {
  list: (p: ListParams) =>
    http.get<unknown, PageResult<QuestionTag>>("/question-tags", { params: p }),
  all: () => http.get<unknown, QuestionTag[]>("/question-tags/all"),
  create: (d: Partial<QuestionTag>) =>
    http.post<unknown, QuestionTag>("/question-tags", d),
  update: (id: number, d: Partial<QuestionTag>) =>
    http.put<unknown, QuestionTag>(`/question-tags/${id}`, d),
  remove: (id: number) => http.delete<unknown, void>(`/question-tags/${id}`),
};
