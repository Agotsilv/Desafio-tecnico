import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";
import { Product, Review } from "@/types/product";

// Configuração base da API
const API_BASE_URL = "http://localhost:3000";

// Instância do axios configurada
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para requisições
api.interceptors.request.use(
  (config) => {
    // Adicionar token de autenticação se disponível
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error("❌ Erro na requisição:", error);
    return Promise.reject(error);
  }
);

// Interceptor para respostas
api.interceptors.response.use(
  (response: AxiosResponse) => {
    // console.log(`✅ ${response.status} ${response.config.url}`);
    return response;
  },
  (error: AxiosError) => {
    console.error("❌ Erro na resposta:", error);

    // Tratamento de erros específicos
    if (error.response) {
      const { status, data } = error.response;

      switch (status) {
        case 401:
          console.error("🔐 Não autorizado - token inválido ou expirado");
          // Redirecionar para login ou limpar token
          localStorage.removeItem("authToken");
          break;
        case 403:
          console.error("🚫 Acesso negado");
          break;
        case 404:
          console.error("🔍 Recurso não encontrado");
          break;
        case 500:
          console.error("💥 Erro interno do servidor");
          break;
        default:
          console.error(`❌ Erro ${status}:`, data);
      }
    } else if (error.request) {
      console.error("🌐 Erro de rede - servidor não respondeu");
    } else {
      console.error("⚙️ Erro na configuração da requisição:", error.message);
    }

    return Promise.reject(error);
  }
);

// Tipos para as respostas da API
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Serviços da API
export const productService = {
  // Buscar todos os produtos
  async getProducts(): Promise<Product[]> {
    try {
      const response = await api.get<Product[]>("/products");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
      throw error;
    }
  },

  // Buscar produto por ID
  async getProductById(id: string): Promise<Product> {
    try {
      const response = await api.get<Product>(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar produto ${id}:`, error);
      throw error;
    }
  },

  // Criar novo produto
  async createProduct(
    productData: Omit<Product, "_id" | "createdAt" | "updatedAt">
  ): Promise<Product> {
    try {
      const response = await api.post<Product>("/products", productData);
      return response.data;
    } catch (error) {
      console.error("Erro ao criar produto:", error);
      throw error;
    }
  },

  // Atualizar produto
  async updateProduct(
    id: string,
    productData: Partial<Product>
  ): Promise<Product> {
    try {
      const response = await api.patch<Product>(`/products/${id}`, productData);
      return response.data;
    } catch (error) {
      console.error(`Erro ao atualizar produto ${id}:`, error);
      throw error;
    }
  },

  // Deletar produto
  async deleteProduct(id: string): Promise<void> {
    try {
      await api.delete(`/products/${id}`);
    } catch (error) {
      console.error(`Erro ao deletar produto ${id}:`, error);
      throw error;
    }
  },
};

export const reviewService = {
  // Buscar reviews de um produto
  async getReviewsByProduct(productId: string): Promise<Review[]> {
    try {
      const response = await api.get<Review[]>(`/reviews/product/${productId}`);

      console.log("RESPONSE REVIEW SERVICE", response);

      return response.data;
    } catch (error) {
      console.error(`Erro ao buscar reviews do produto ${productId}:`, error);
      throw error;
    }
  },

  // Criar nova review
  async createReview(
    reviewData: Omit<Review, "_id" | "createdAt">
  ): Promise<Review> {
    try {
      const response = await api.post<Review>("/reviews", reviewData);
      return response.data;
    } catch (error) {
      console.error("Erro ao criar review:", error);
      throw error;
    }
  },

  // Atualizar review
  async updateReview(id: string, reviewData: Partial<Review>): Promise<Review> {
    try {
      const response = await api.patch<Review>(`/reviews/${id}`, reviewData);
      return response.data;
    } catch (error) {
      console.error(`Erro ao atualizar review ${id}:`, error);
      throw error;
    }
  },

  // Deletar review
  async deleteReview(id: string): Promise<void> {
    try {
      await api.delete(`/reviews/${id}`);
    } catch (error) {
      console.error(`Erro ao deletar review ${id}:`, error);
      throw error;
    }
  },
};

export default api;
