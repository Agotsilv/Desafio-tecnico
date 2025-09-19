import { ProductWithReviews } from '@/types/product';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/card';
import { Button } from '@/components/button';
import { Badge } from '@/components/badge';
import { StarRating } from './StarRating';
import { Eye, Edit, Trash2 } from 'lucide-react';

interface ProductCardProps {
  product: ProductWithReviews;
  onView: (product: ProductWithReviews) => void;
  onEdit: (product: ProductWithReviews) => void;
  onDelete: (productId: string) => void;
}

export const ProductCard = ({ product, onView, onEdit, onDelete }: ProductCardProps) => {
  return (
    <Card className="group hover:shadow-lg transition-all duration-200 h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg line-clamp-2">{product.name}</h3>
            <Badge variant="secondary" className="shrink-0">
              {product.category}
            </Badge>
          </div>
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-2">
              <StarRating rating={product.averageRating} size="sm" />
              <span className="text-sm text-muted-foreground">
                ({product.reviewCount} {product.reviewCount === 1 ? 'avaliação' : 'avaliações'})
              </span>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        <p className="text-muted-foreground text-sm line-clamp-3 mb-3">
          {product.description}
        </p>
        <div className="text-2xl font-bold text-primary">
          R$ {(product?.price ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </div>
      </CardContent>

      <CardFooter className="pt-3 gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onView(product)}
          className="flex-1"
        >
          <Eye className="w-4 h-4 mr-2" />
          Ver Detalhes
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onEdit(product)}
        >
          <Edit className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onDelete(product._id)}
          className="text-destructive hover:text-destructive"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};