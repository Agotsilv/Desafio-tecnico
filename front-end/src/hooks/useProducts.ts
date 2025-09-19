import { useState, useEffect, useCallback } from "react";
import { Product, Review, ProductWithReviews } from "@/types/product";
import { productService, reviewService } from "@/services/api";
import { useToast } from "@/components/toast";

export const useProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const { showToast } = useToast();

  // Carregar produtos
  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const productsData = await productService.getProducts();
      setProducts(productsData);
    } catch (error) {
      console.error("Erro ao carregar produtos da API:", error);
      setError("Erro ao carregar produtos. Usando dados locais.");
      setIsOnline(false);
      showToast("Erro ao carregar produtos", { type: "error" });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // Carregar reviews de todos os produtos
  const loadReviews = useCallback(async () => {
    try {
      const allReviews: Review[] = [];
      for (const product of products) {
        try {
          const productReviews = await reviewService.getReviewsByProduct(
            product._id
          );
          allReviews.push(...productReviews);
        } catch (error) {
          console.error(
            `Erro ao carregar reviews do produto ${product._id}:`,
            error
          );
        }
      }
      setReviews(allReviews);
    } catch (error) {
      console.error("Erro ao carregar reviews da API:", error);
      showToast("Erro ao carregar avaliações", { type: "error" });
    }
  }, [products, showToast]);

  // Carregar dados iniciais
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (products.length > 0) {
      loadReviews();
    }
  }, [products, loadReviews]);

  // Produto com reviews
  const getProductWithReviews = (
    productId: string
  ): ProductWithReviews | null => {
    const product = products.find((p) => p._id === productId);
    if (!product) return null;

    const productReviews = (reviews ?? []).filter(
      (r) => r?.productId === productId
    );
    const averageRating =
      productReviews.length > 0
        ? productReviews.reduce((sum, r) => sum + r.rating, 0) /
          productReviews.length
        : 0;

    return {
      ...product,
      reviews: productReviews,
      averageRating,
      reviewCount: productReviews.length,
    };
  };

  const getAllProductsWithReviews = (): ProductWithReviews[] => {
    return products
      .map((product) => getProductWithReviews(product._id)!)
      .filter(Boolean);
  };

  // Adicionar produto
  const addProduct = async (
    productData: Omit<Product, "id" | "createdAt" | "updatedAt">
  ): Promise<Product> => {
    setLoading(true);
    setError(null);

    try {
      const newProduct = await productService.createProduct(productData);
      setProducts((prev) => [...prev, newProduct]);

      loadProducts();

      showToast("Produto criado com sucesso", { type: "success" });
      return newProduct;
    } catch (error) {
      console.error("Erro ao criar produto ##########################:", error);
      setError("Erro ao criar produto");
      showToast("Erro ao criar produto", { type: "error" });

      // fallback offline
      const fallbackProduct: Product = {
        ...productData,
        _id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setProducts((prev) => [...prev, fallbackProduct]);
      return fallbackProduct;
    } finally {
      setLoading(false);
    }
  };

  // Atualizar produto
  const updateProduct = async (
    id: string,
    productData: Partial<Product>
  ): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const updatedProduct = await productService.updateProduct(
        id,
        productData
      );
      setProducts((prev) =>
        prev.map((p) => (p._id === id ? updatedProduct : p))
      );
      setIsOnline(true);
      showToast("Produto atualizado", { type: "success" });
    } catch (error) {
      console.error("Erro ao atualizar produto:", error);
      setError("Erro ao atualizar produto");
      showToast("Erro ao atualizar produto", { type: "error" });

      // fallback offline
      setProducts((prev) =>
        prev.map((p) =>
          p._id === id ? { ...p, ...productData, updatedAt: new Date() } : p
        )
      );
      setIsOnline(false);
    } finally {
      setLoading(false);
    }
  };

  // Deletar produto
  const deleteProduct = async (id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await productService.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      setReviews((prev) => prev.filter((r) => r.productId !== id));
      setIsOnline(true);
      showToast("Produto excluído", { type: "success" });
    } catch (error) {
      console.error("Erro ao deletar produto:", error);
      setError("Erro ao deletar produto");
      showToast("Erro ao excluir produto", { type: "error" });

      // fallback offline
      setProducts((prev) => prev.filter((p) => p._id !== id));
      setReviews((prev) => prev.filter((r) => r.productId !== id));
      setIsOnline(false);
    } finally {
      setLoading(false);
    }
  };

  // Adicionar review
  const addReview = async (
    reviewData: Omit<Review, "_id" | "createdAt">
  ): Promise<Review | null> => {
    setLoading(true);
    setError(null);

    try {
      const newReview = await reviewService.createReview(reviewData);

      if (!newReview?._id) {
        console.warn(
          "Review salvo, mas backend não retornou objeto completo:",
          newReview
        );
        return null;
      }

      // Atualiza imediatamente no estado
      setReviews((prev) => [...prev, newReview]);

      // Opcional: sincronizar depois de um tempo
      setTimeout(() => loadReviews(), 500);
      showToast("Avaliação enviada", { type: "success" });
      return newReview;
    } catch (error) {
      console.error("Erro ao criar review:", error);
      setError("Erro ao criar review");
      showToast("Erro ao enviar avaliação", { type: "error" });
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Atualizar review
  const updateReview = async (
    _id: string,
    reviewData: Partial<Review>
  ): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      const updatedReview = await reviewService.updateReview(_id, reviewData);

      setReviews((prev) =>
        prev.map((r) => (r._id === _id ? updatedReview : r))
      );
      setIsOnline(true);
      showToast("Avaliação atualizada", { type: "success" });
    } catch (error) {
      console.error("Erro ao atualizar review:", error);
      setError("Erro ao atualizar review");
      showToast("Erro ao atualizar avaliação", { type: "error" });

      // fallback offline
      setReviews((prev) =>
        prev.map((r) => (r._id === _id ? { ...r, ...reviewData } : r))
      );
      setIsOnline(false);
    } finally {
      setLoading(false);
    }
  };

  // Deletar review
  const deleteReview = async (_id: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await reviewService.deleteReview(_id);
      setReviews((prev) => prev.filter((r) => r._id !== _id));
      setIsOnline(true);
      showToast("Avaliação excluída", { type: "success" });
    } catch (error) {
      console.error("Erro ao deletar review:", error);
      setError("Erro ao deletar review");
      showToast("Erro ao excluir avaliação", { type: "error" });

      // fallback offline
      setReviews((prev) => prev.filter((r) => r._id !== _id));
      setIsOnline(false);
    } finally {
      setLoading(false);
    }
  };

  return {
    products,
    reviews,
    loading,
    error,
    isOnline,
    getProductWithReviews,
    getAllProductsWithReviews,
    addProduct,
    updateProduct,
    deleteProduct,
    addReview,
    updateReview,
    deleteReview,
    loadProducts,
    loadReviews,
  };
};
