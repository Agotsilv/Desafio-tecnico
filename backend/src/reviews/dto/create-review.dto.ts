import { IsString, IsNumber, IsNotEmpty, Min, Max, MinLength, IsMongoId } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({
    description: 'ID do produto que está sendo avaliado',
    example: '507f1f77bcf86cd799439011',
  })
  @IsMongoId()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({
    description: 'Nome do autor da avaliação',
    example: 'João Silva',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  author: string;

  @ApiProperty({
    description: 'Nota da avaliação (1 a 5)',
    example: 4,
    minimum: 1,
    maximum: 5,
  })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({
    description: 'Comentário da avaliação',
    example: 'Produto excelente, entrega rápida e qualidade superior ao esperado!',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  comment: string;
}
