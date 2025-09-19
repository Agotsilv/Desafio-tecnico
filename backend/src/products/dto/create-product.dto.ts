import {
  IsString,
  IsNumber,
  IsNotEmpty,
  Min,
  MinLength,
  IsUrl,
  IsOptional,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateProductDto {
  @ApiProperty({
    description: "Nome do produto",
    example: "Smartphone Samsung Galaxy S21",
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  name: string;

  @ApiProperty({
    description: "Descrição detalhada do produto",
    example:
      "Smartphone com tela de 6.2 polegadas, câmera de 64MP e bateria de 4000mAh",
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  description: string;

  @ApiProperty({
    description: "Preço do produto em reais",
    example: 1299.99,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({
    description: "Categoria do produto",
    example: "Eletrônicos",
  })
  @IsString()
  @IsNotEmpty()
  category: string;
}
