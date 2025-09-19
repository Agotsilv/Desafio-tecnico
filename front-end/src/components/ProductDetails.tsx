import { useState } from 'react';
import { ProductWithReviews, Review } from '@/types/product';
import { Button } from '@/components/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/card';
import { Badge } from '@/components/badge';
import { Textarea } from '@/components/textarea';
import { Input } from '@/components/input';
import { Label } from '@/components/label';
import { Separator } from '@/components/separator';
import { StarRating } from './StarRating';
import { Edit, Trash2, Plus, User } from 'lucide-react';

interface ProductDetailsProps {
  product: ProductWithReviews;
  onClose: () => void;
  onAddReview: (reviewData: Omit<Review, '_id' | 'createdAt'>) => void;
  onEditReview: (reviewId: string, reviewData: Partial<Review>) => void;
  onDeleteReview: (reviewId: string) => void;
}

export const ProductDetails = ({
  product,
  onClose,
  onAddReview,
  onEditReview,
  onDeleteReview,
}: ProductDetailsProps) => {
  const [showAddReview, setShowAddReview] = useState(false);
  const [editingReview, setEditingReview] = useState<string | null>(null);
  const [reviewForm, setReviewForm] = useState({
    author: '',
    rating: 5,
    comment: '',
  });
  const [reviewErrors, setReviewErrors] = useState<Record<string, string>>({});

  const validateReviewForm = () => {
    const newErrors: Record<string, string> = {};

    if (!reviewForm.author.trim()) {
      newErrors.author = 'Nome é obrigatório';
    }

    if (!reviewForm.comment.trim()) {
      newErrors.comment = 'Comentário é obrigatório';
    } else if (reviewForm.comment.trim().length < 10) {
      newErrors.comment = 'Comentário deve ter pelo menos 10 caracteres';
    }

    setReviewErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateReviewForm()) {
      return;
    }

    if (editingReview) {
      onEditReview(editingReview, {
        author: reviewForm.author.trim(),
        rating: reviewForm.rating,
        comment: reviewForm.comment.trim(),
      });
      setEditingReview(null);
    } else {
      onAddReview({
        productId: product._id,
        author: reviewForm.author.trim(),
        rating: reviewForm.rating,
        comment: reviewForm.comment.trim(),
      });
      setShowAddReview(false);
    }
    onClose()
    setReviewForm({ author: '', rating: 5, comment: '' });
    setReviewErrors({});
  };

  const handleEditReview = (review: Review) => {
    setReviewForm({
      author: review.author,
      rating: review.rating,
      comment: review.comment,
    });
    setEditingReview(review._id);
    setShowAddReview(false);
  };


  const handleDeleteReview = (reviewId: string) => {
    onDeleteReview(reviewId);
    onClose()
  };


  const handleCancelEdit = () => {
    setEditingReview(null);
    setShowAddReview(false);
    setReviewForm({ author: '', rating: 5, comment: '' });
    setReviewErrors({});
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <CardTitle className="text-2xl">{product.name}</CardTitle>
                <Badge variant="secondary">{product.category}</Badge>
              </div>
              {product.reviewCount > 0 && (
                <div className="flex items-center gap-2">
                  <StarRating rating={product.averageRating} />
                  <span className="text-muted-foreground">
                    ({product.reviewCount} {product.reviewCount === 1 ? 'avaliação' : 'avaliações'})
                  </span>
                </div>
              )}
            </div>
            <Button variant="outline" onClick={onClose}>
              ✕
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {product.imageUrl && (
            <div className="aspect-video w-full max-w-md overflow-hidden rounded-lg bg-muted">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <p className="text-muted-foreground mb-4">{product.description}</p>
            <div className="text-3xl font-bold text-primary">
              R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Avaliações ({product.reviewCount})</CardTitle>
            <Button
              onClick={() => setShowAddReview(true)}
              size="sm"
              disabled={showAddReview || editingReview !== null}
            >
              <Plus className="w-4 h-4 mr-2" />
              Nova Avaliação
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {(showAddReview || editingReview) && (
            <Card>
              <CardContent className="pt-6">
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="author">Seu Nome</Label>
                    <Input
                      id="author"
                      type="text"
                      value={reviewForm.author}
                      onChange={(e) => {
                        setReviewForm(prev => ({ ...prev, author: e.target.value }));
                        if (reviewErrors.author) {
                          setReviewErrors(prev => ({ ...prev, author: '' }));
                        }
                      }}
                      placeholder="Digite seu nome"
                      required
                      className={reviewErrors.author ? 'border-red-500' : ''}
                    />
                    {reviewErrors.author && <p className="text-sm text-red-500">{reviewErrors.author}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label>Avaliação</Label>
                    <StarRating
                      rating={reviewForm.rating}
                      interactive
                      onRatingChange={(rating) => setReviewForm(prev => ({ ...prev, rating }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="comment">Comentário</Label>
                    <Textarea
                      id="comment"
                      value={reviewForm.comment}
                      onChange={(e) => {
                        setReviewForm(prev => ({ ...prev, comment: e.target.value }));
                        if (reviewErrors.comment) {
                          setReviewErrors(prev => ({ ...prev, comment: '' }));
                        }
                      }}
                      placeholder="Compartilhe sua experiência... (mínimo 10 caracteres)"
                      rows={3}
                      required
                      className={reviewErrors.comment ? 'border-red-500' : ''}
                    />
                    {reviewErrors.comment && <p className="text-sm text-red-500">{reviewErrors.comment}</p>}
                    <p className="text-xs text-muted-foreground">
                      {reviewForm.comment.length}/10 caracteres mínimos
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button type="submit" size="sm">
                      {editingReview ? 'Atualizar' : 'Enviar'} Avaliação
                    </Button>
                    <Button type="button" variant="outline" size="sm" onClick={handleCancelEdit}>
                      Cancelar
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {product.reviews.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <User className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Nenhuma avaliação ainda. Seja o primeiro a avaliar!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((review, index) => (
                <div key={review._id}>
                  {index > 0 && <Separator />}
                  <div className="flex items-start justify-between pt-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{review.author}</span>
                        <StarRating rating={review.rating} size="sm" />
                        <span className="text-sm text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString("pt-BR")}

                        </span>
                      </div>
                      <p className="text-muted-foreground">{review.comment}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditReview(review)}
                        disabled={showAddReview || editingReview !== null}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteReview(review._id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};