# Criativa – Site Profissional (Front + API + Admin)

Projeto completo com:
- **Site (Vite)**: páginas (Home/Serviços/Produtos/Retirada & Entrega/Avaliações/Sobre/Contato)
- **API (Express + SQLite)**: produtos, avaliações, contato
- **Admin**: CRUD de produtos + **upload de imagem** + **URL externa com download e salvamento local**
- **Categorias em blocos**: Fotografia / Presentes / Papelaria / Eletrônicos
- **Variações** (ex: tamanhos e preços para revelação / molduras)

---

## Requisitos
- Node.js 18+ (recomendado)

---

## Como rodar (passo a passo)

### 1) API + Banco (SQLite)
```bash
cd server
npm install
npm run dev
```
API em: `http://localhost:3333`

Endpoints úteis:
- `GET /health`
- `GET /products`
- `GET /products/:id`
- `GET /products/admin/all` (auth)
- `POST /upload/file` (auth)
- `POST /upload/from-url` (auth)

Uploads locais ficam em:
- `http://localhost:3333/uploads/<arquivo>`

### 2) Front-end
Em outro terminal:
```bash
cd client
npm install
npm run dev
```
Site em: `http://localhost:5173`

> O front já aponta para a API em `http://localhost:3333` (ver `client/js/config.js`).

---

## Admin
- URL: `http://localhost:5173/admin.html`

### Login padrão
Crie um arquivo `.env` dentro de `server/` (ou copie de `.env.example`):

```env
PORT=3333
JWT_SECRET=troque-por-um-segredo-forte
ADMIN_USER=admin
ADMIN_PASS=admin123
```

---

## Upload de imagem (admin)
No Admin você pode:
1) **Fazer upload** (jpg/png/webp)
2) Colar **URL externa**

Quando você cola URL externa, a API tenta **baixar a imagem e salvar em /uploads**.

**Atenção:** links de Pinterest/Google Images muitas vezes não são link direto de imagem (retornam HTML) → a API vai rejeitar com erro `not_an_image`.

---

## Variações (opções)
Você pode cadastrar variações no Admin no campo **Variações JSON**, por exemplo:

```json
[{"name":"10x15","price":200},{"name":"15x21","price":400}]
```

- `price` é em **centavos**.
- A página do produto mostra as opções e atualiza o valor.

---

## Ajustes rápidos
- WhatsApp/telefone/endereço: `client/js/site-data.js`
- Estilo e tema (inclui dark mode): `client/css/styles.css`
- Seed inicial de produtos: `server/db.js`
