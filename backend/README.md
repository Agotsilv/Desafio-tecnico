# 🛒 API CRUD Products

API REST desenvolvida em NestJS com MongoDB para gerenciamento de produtos e avaliações.

## 🚀 Funcionalidades

### Produtos (Products)

- ✅ Criar produto
- ✅ Listar produtos
- ✅ Buscar produto por ID
- ✅ Atualizar produto
- ✅ Remover produto

### Avaliações (Reviews)

- ✅ Criar avaliação
- ✅ Listar avaliações de um produto
- ✅ Buscar avaliação por ID
- ✅ Atualizar avaliação
- ✅ Remover avaliação
- ✅ **Obter média das avaliações** (usando aggregation pipeline do MongoDB)

## 🛠️ Tecnologias

- **NestJS** - Framework Node.js
- **MongoDB** - Banco de dados NoSQL
- **Mongoose** - ODM para MongoDB
- **Swagger** - Documentação da API
- **Class Validator** - Validação de dados
- **TypeScript** - Linguagem de programação

## 📋 Pré-requisitos

- Node.js (versão 16 ou superior)
- MongoDB (versão 4.4 ou superior)
- npm ou yarn

## 🔧 Instalação

1. Clone o repositório:

```bash
git clone <url-do-repositorio>
cd crud-products
```

2. Instale as dependências:

```bash
npm install
```

3. Certifique-se de que o MongoDB está rodando:

```bash
# No Windows (se instalado via MSI)
net start MongoDB

# No macOS (se instalado via Homebrew)
brew services start mongodb-community

# No Linux
sudo systemctl start mongod
```

4. Execute a aplicação:

```bash
# Desenvolvimento
npm run start:dev

# Produção
npm run build
npm run start:prod
```

## 📚 Documentação da API

Após iniciar a aplicação, a documentação Swagger estará disponível em:

- **URL**: http://localhost:3000/api

## 🗄️ Estrutura do Banco de Dados

### Produto (Product)

```typescript
{
  name: string,           // Nome do produto
  description: string,    // Descrição detalhada
  price: number,          // Preço em reais
  category: string,       // Categoria do produto
  imageUrl?: string,      // URL da imagem do produto (opcional)
  createdAt: Date        // Data de criação
}
```

### Avaliação (Review)

```typescript
{
  productId: ObjectId,    // Referência ao produto
  author: string,         // Nome do autor
  rating: number,         // Nota de 1 a 5
  comment: string,        // Comentário da avaliação
  createdAt: Date        // Data de criação
}
```

## 🔗 Endpoints da API

### Produtos

- `POST /products` - Criar produto
- `GET /products` - Listar produtos
- `GET /products/:id` - Buscar produto por ID
- `PATCH /products/:id` - Atualizar produto
- `DELETE /products/:id` - Remover produto

### Avaliações

- `POST /reviews` - Criar avaliação
- `GET /reviews/product/:productId` - Listar avaliações de um produto
- `GET /reviews/:id` - Buscar avaliação por ID
- `PATCH /reviews/:id` - Atualizar avaliação
- `DELETE /reviews/:id` - Remover avaliação
- `GET /reviews/product/:productId/average` - Obter média das avaliações

## 📊 Exemplo de Uso

### Criar um produto:

```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Smartphone Samsung Galaxy S21",
    "description": "Smartphone com tela de 6.2 polegadas, câmera de 64MP e bateria de 4000mAh",
    "price": 1299.99,
    "category": "Eletrônicos"
  }'
```

### Criar uma avaliação:

```bash
curl -X POST http://localhost:3000/reviews \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "507f1f77bcf86cd799439011",
    "author": "João Silva",
    "rating": 4,
    "comment": "Produto excelente, entrega rápida e qualidade superior ao esperado!"
  }'
```

### Obter média das avaliações:

```bash
curl http://localhost:3000/reviews/product/507f1f77bcf86cd799439011/average
```

Resposta:

```json
{
  "averageRating": 4.2,
  "totalReviews": 15
}
```

## 🧪 Testes

```bash
# Testes unitários
npm run test

# Testes e2e
npm run test:e2e

# Cobertura de testes
npm run test:cov
```

## 📝 Scripts Disponíveis

- `npm run start` - Inicia a aplicação
- `npm run start:dev` - Inicia em modo desenvolvimento com hot-reload
- `npm run start:debug` - Inicia em modo debug
- `npm run build` - Compila o projeto
- `npm run test` - Executa testes unitários
- `npm run test:e2e` - Executa testes end-to-end
- `npm run lint` - Executa o linter
- `npm run format` - Formata o código

## 🤝 Contribuição

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.
