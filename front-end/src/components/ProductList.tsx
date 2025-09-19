import { ProductWithReviews } from '@/types/product';
import { ProductCard } from './ProductCard';

interface ProductListProps {
  products: ProductWithReviews[];
  onView: (product: ProductWithReviews) => void;
  onEdit: (product: ProductWithReviews) => void;
  onDelete: (productId: string) => void;
}

export const ProductList = ({ products, onView, onEdit, onDelete }: ProductListProps) => {
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-muted-foreground mb-4">
          <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
            <span className="text-2xl">📦</span>
          </div>
          <h3 className="text-lg font-medium mb-2">Nenhum produto encontrado</h3>
          <p className="text-sm">Adicione seu primeiro produto para começar.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};