import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Review, ReviewDocument } from './schemas/review.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
  ) {}

  async create(createReviewDto: CreateReviewDto): Promise<Review> {
    // Validar se o productId é um ObjectId válido
    if (!Types.ObjectId.isValid(createReviewDto.productId)) {
      throw new BadRequestException('ID do produto inválido');
    }

    const createdReview = new this.reviewModel({
      ...createReviewDto,
      productId: new Types.ObjectId(createReviewDto.productId),
    });
    
    return createdReview.save();
  }

  async findAllByProduct(productId: string): Promise<Review[]> {
    if (!Types.ObjectId.isValid(productId)) {
      throw new BadRequestException('ID do produto inválido');
    }

    return this.reviewModel
      .find({ productId: new Types.ObjectId(productId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Review> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID da avaliação inválido');
    }

    const review = await this.reviewModel.findById(id).exec();
    if (!review) {
      throw new NotFoundException(`Avaliação com ID ${id} não encontrada`);
    }
    return review;
  }

  async update(id: string, updateReviewDto: UpdateReviewDto): Promise<Review> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID da avaliação inválido');
    }

    // Se productId está sendo atualizado, validar se é válido
    if (updateReviewDto.productId && !Types.ObjectId.isValid(updateReviewDto.productId)) {
      throw new BadRequestException('ID do produto inválido');
    }

    const updateData = updateReviewDto.productId 
      ? { ...updateReviewDto, productId: new Types.ObjectId(updateReviewDto.productId) }
      : updateReviewDto;

    const updatedReview = await this.reviewModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();
    
    if (!updatedReview) {
      throw new NotFoundException(`Avaliação com ID ${id} não encontrada`);
    }
    
    return updatedReview;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID da avaliação inválido');
    }

    const result = await this.reviewModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Avaliação com ID ${id} não encontrada`);
    }
  }

  async getAverageRating(productId: string): Promise<{ averageRating: number; totalReviews: number }> {
    if (!Types.ObjectId.isValid(productId)) {
      throw new BadRequestException('ID do produto inválido');
    }

    const result = await this.reviewModel.aggregate([
      {
        $match: {
          productId: new Types.ObjectId(productId)
        }
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 }
        }
      }
    ]).exec();

    if (result.length === 0) {
      return { averageRating: 0, totalReviews: 0 };
    }

    return {
      averageRating: Math.round(result[0].averageRating * 100) / 100, // Arredondar para 2 casas decimais
      totalReviews: result[0].totalReviews
    };
  }
}
