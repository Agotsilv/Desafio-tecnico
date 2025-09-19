import { useState } from 'react';
import { Product, ProductWithReviews, Review } from '@/types/product';
import { useProducts } from '@/hooks/useProducts';
import { ProductList } from '@/components/ProductList';
import { ProductForm } from '@/components/ProductForm';
import { ProductDetails } from '@/components/ProductDetails';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { Plus, Search, Package } from 'lucide-react';

type ViewMode = 'list' | 'form' | 'details';

const Index = () => {
  const {
    getAllProductsWithReviews,
    addProduct,
    updateProduct,
    deleteProduct,
    addReview,
    updateReview,
    deleteReview,
    loadReviews,
  } = useProducts();

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedProduct, setSelectedProduct] = useState<ProductWithReviews | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const products = getAllProductsWithReviews();
  const filteredProducts = products.filter(product =>
    (product.name?.toLowerCase() ?? "").includes(searchTerm.toLowerCase()) ||
    (product.description?.toLowerCase() ?? "").includes(searchTerm.toLowerCase()) ||
    (product.category?.toLowerCase() ?? "").includes(searchTerm.toLowerCase())
  );


  const handleAddProduct = () => {
    setSelectedProduct(null);
    setViewMode('form');
  };

  const handleEditProduct = (product: ProductWithReviews) => {
    setSelectedProduct(product);
    setViewMode('form');
  };

  const handleViewProduct = (product: ProductWithReviews) => {
    setSelectedProduct(product);
    setViewMode('details');
  };

  const handleDeleteProduct = async (productId: string) => {
    await deleteProduct(productId);
  };

  const handleFormSubmit = async (productData: Product) => {
    if (selectedProduct) {
      await updateProduct(selectedProduct._id, productData);
    } else {
      await addProduct(productData);
    }
    setViewMode('list');
    setSelectedProduct(null);
  };

  const handleFormCancel = () => {
    setViewMode('list');
    setSelectedProduct(null);
  };

  const handleAddReview = async (reviewData: Omit<Review, '_id' | 'createdAt'>) => {
    const created = await addReview(reviewData);
    await loadReviews();
    const updatedProduct = getAllProductsWithReviews().find(p => p._id === selectedProduct?._id);
    if (updatedProduct) {
      setSelectedProduct(updatedProduct);
    }
    return created;
  };

  const handleEditReview = async (reviewId: string, reviewData: Partial<Review>) => {
    await updateReview(reviewId, reviewData);
    // Atualizar o produto selecionado
    const updatedProduct = getAllProductsWithReviews().find(p => p._id === selectedProduct?._id);
    if (updatedProduct) {
      setSelectedProduct(updatedProduct);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    await deleteReview(reviewId);
    const updatedProduct = getAllProductsWithReviews().find(p => p._id === selectedProduct?._id);
    if (updatedProduct) {
      setSelectedProduct(updatedProduct);
    }
  };

  const handleCloseDetails = () => {
    setViewMode('list');
    setSelectedProduct(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <Package className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold">Gerenciador de Produtos</h1>
            </div>
          </div>
          <p className="text-muted-foreground">
            Gerencie seus produtos e avaliações de forma simples e eficiente.
          </p>
        </div>

        {/* Content */}
        {viewMode === 'list' && (
          <div className="space-y-6">
            {/* Search and Actions */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  type="text"
                  placeholder="Buscar produtos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button onClick={handleAddProduct} className="shrink-0">
                <Plus className="w-4 h-4 mr-2" />
                Novo Produto
              </Button>
            </div>

            {/* Products Grid */}
            <ProductList
              products={filteredProducts}
              onView={handleViewProduct}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
            />

            {/* Results Info */}
            {searchTerm && (
              <div className="text-center text-muted-foreground">
                {filteredProducts.length === 0
                  ? 'Nenhum produto encontrado para essa busca.'
                  : `${filteredProducts.length} produto${filteredProducts.length !== 1 ? 's' : ''} encontrado${filteredProducts.length !== 1 ? 's' : ''}.`
                }
              </div>
            )}
          </div>
        )}

        {viewMode === 'form' && (
          <ProductForm
            product={selectedProduct}
            onSubmit={handleFormSubmit}
            onCancel={handleFormCancel}
          />
        )}

        {viewMode === 'details' && selectedProduct && (
          <ProductDetails
            product={selectedProduct}
            onClose={handleCloseDetails}
            onAddReview={handleAddReview}
            onEditReview={handleEditReview}
            onDeleteReview={handleDeleteReview}
          />
        )}
      </div>
    </div>
  );
};

export default Index;