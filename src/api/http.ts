// axios 实例封装：统一 baseURL、统一解包响应、统一错误提示
//
// 后端响应协议：{ code: 0|非0, message: string, data: T }
// 拦截器(Interceptor)：在请求发出前/响应到达后统一做前置处理
import axios from "axios";
import { message } from "antd";

export interface ApiResp<T> {
  code: number;
  message: string;
  data: T;
}

// 分页结果类型（与后端 PageResult 对应）
export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  page_size: number;
}

const http = axios.create({
  baseURL: "/api", // 走 Vite 代理转发到 http://localhost:3000
  timeout: 10000,
});

// 响应拦截器：剥掉 ApiResp 外壳，业务代码直接拿到 data
// code !== 0 时统一弹错误提示并 reject
http.interceptors.response.use(
  (resp) => {
    const body = resp.data as ApiResp<unknown>;
    if (body && body.code === 0) {
      return body.data as never; // 直接返回业务数据
    }
    message.error(body?.message || "请求失败");
    return Promise.reject(new Error(body?.message || "请求失败"));
  },
  (err) => {
    // HTTP 层错误（网络断开 / 4xx / 5xx）
    const msg = err.response?.data?.message || err.message || "网络错误";
    message.error(msg);
    return Promise.reject(err);
  }
);

export default http;
