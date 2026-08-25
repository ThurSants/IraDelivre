# IRÁ — delivery multi-segmento (Next.js + Supabase)

MVP de um delivery local — restaurantes, farmácias, mercados e "todo tipo de
coisa" — construído com **Next.js 15 (App Router)**, **React**,
**TypeScript**, **Tailwind CSS**, componentes no estilo **shadcn/ui** e
**Supabase** como banco de dados/backend.

O front-end e o design não mudaram: o que era lido de arrays estáticos em
`lib/mock-data.ts` agora vem do Postgres do Supabase, com leitura, criação,
edição e remoção reais (ver [Dados e Supabase](#dados-e-supabase)).

## Identidade

- **Nome:** IRÁ — curto, vem de "Irará", também lembra "ir" / "vou pedir".
- **Paleta:** Verde Mandioca `#3FA34D` (ações), Azul Irará `#0E5AA7`
  (navegação/confiança), Creme Farinha `#F5EBD7` (fundo), Terracota Cerâmica
  `#C66A3D` (destaques) e Grafite `#2D2D2D` (texto/interface).
- **Tipografia:** Poppins (títulos) e Manrope (texto), conforme o manual de marca.
- **Categorias:** Restaurantes, Sorveterias, Farmácias, Mercados, Bebidas, Pet Shops
  e Outros — cada uma com ícone e cor próprios, usadas para filtrar a home do cliente.
- Interface inspirada em iFood, Uber Eats, Airbnb e Apple: bastante espaço em
  branco, cards limpos, categorias retas (sem elementos "tortos").

## Login de demonstração (sem autenticação real)

Não há backend de auth nem validação real — é só para mostrar que o app terá
3 perfis de acesso. Na tela inicial (`/`), entre com:

| Usuário | Senha | Área |
|---|---|---|
| `user1` | `1234` | Cliente |
| `user2` | `1234` | Estabelecimento |
| `user3` | `1234` | Entregador |

A estrutura já está pronta para trocar isso por Supabase Auth depois (veja
[Próximos passos](#próximos-passos-fora-do-escopo-deste-mvp)).

## Dados e Supabase

### 1. Criar o projeto Supabase

1. Crie uma conta/projeto em [supabase.com](https://supabase.com).
2. No painel do projeto, abra **SQL Editor**.
3. Rode o conteúdo de `supabase/schema.sql` (cria as tabelas e as políticas
   de Row Level Security).
4. Rode o conteúdo de `supabase/seed.sql` (popula com os mesmos dados de
   demonstração que o app já usava — estabelecimentos, produtos, pedidos e
   o entregador).

### 2. Configurar as variáveis de ambiente

1. Copie `.env.local.example` para `.env.local`.
2. Em **Project Settings > API** no Supabase, copie:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (secreta; hoje não é
     usada por nenhuma página, fica pronta para funcionalidades de servidor
     no futuro — nunca a exponha no front-end)

`.env.local` nunca é commitado (está no `.gitignore`). Na Vercel, cadastre os
mesmos três nomes em **Project Settings > Environment Variables** antes do
deploy — sem eles o app builda normalmente, mas mostra uma tela de erro com
"Tentar novamente" em vez de travar.

### 3. Como o código está organizado

```
lib/supabase/
  client.ts     # client do browser (chave anon) — usado pelas páginas hoje
  server.ts     # client do servidor (service role) — pronto p/ uso futuro
lib/data/
  establishments.ts   # getEstablishments, getEstablishment, setEstablishmentOpen
  products.ts          # getCatalog, setProductAvailability, createProduct, deleteProduct
  orders.ts             # getOrdersByEstablishment, createOrder, updateOrderStatus, deleteOrder...
  delivery.ts            # getDeliveryPerson, registerCompletedDelivery
supabase/
  schema.sql    # tabelas + RLS
  seed.sql      # dados de demonstração (mesmos do antigo mock-data.ts)
```

Cada arquivo em `lib/data/` só fala com uma tabela e sempre devolve os
mesmos tipos de `lib/types.ts` — os componentes não sabem (nem precisam
saber) que existe um banco por trás. **Para adicionar uma tabela nova**,
copie um desses arquivos como modelo: uma função por operação (get/create/
update/delete) e uma função `mapRow` traduzindo as colunas do banco
(snake_case) para o formato do app (camelCase).

Todas as páginas (`app/cliente`, `app/estabelecimento`, `app/entregador`)
buscam os dados num `useEffect`, guardam em `useState` e mostram
`<LoadingState />` durante o carregamento ou `<ErrorState onRetry={...} />`
se a consulta falhar (chave errada, projeto pausado, sem internet etc.).
Ações de escrita (avançar pedido, aceitar entrega, ligar/desligar
disponibilidade) atualizam a tela imediatamente e desfazem a mudança se o
Supabase retornar erro.

### Segurança e RLS

As chaves em `NEXT_PUBLIC_*` são a URL e a chave **anon** do Supabase — elas
são feitas para ficar no navegador; quem protege os dados é o **Row Level
Security** (RLS), configurado em `supabase/schema.sql`. Hoje as políticas de
escrita estão abertas (`using (true)`) porque o app ainda não tem
autenticação real — é o suficiente para o cliente criar pedidos e o
estabelecimento/entregador atualizá-los nesta demonstração. O comentário no
topo do `schema.sql` explica como apertar essas políticas (`auth.uid()`)
quando o login de verdade for adicionado. A **service role key** nunca é
usada no navegador — ela só existe em `lib/supabase/server.ts`, que importa
`server-only` para o build falhar caso alguém tente usá-la num componente
`"use client"`.

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) — você cai na tela de login.
Sem um `.env.local` válido, as páginas carregam mas mostram o estado de erro
com botão "Tentar novamente" ao buscar dados.

## Deploy no Vercel

### Opção 1 — pelo site (mais simples)
1. Suba esta pasta para um repositório no GitHub (ou GitLab/Bitbucket).
2. Acesse [vercel.com/new](https://vercel.com/new) e importe o repositório.
3. Em **Environment Variables**, cadastre `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` (os mesmos
   valores do seu `.env.local`).
4. O Vercel detecta automaticamente que é um projeto Next.js — build command
   `next build`, sem configuração extra. Clique em **Deploy**.

### Opção 2 — pela CLI
```bash
npm install -g vercel
vercel        # segue o assistente para criar o projeto
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel --prod # publica em produção
```

## Áreas do app

- **Login** (`/`) — seleção de perfil + usuário/senha (demonstrativo).
- **Cliente** (`/cliente`) — busca, catálogo por categoria, carrinho e
  checkout que grava um pedido real no Supabase.
- **Estabelecimento** (`/estabelecimento`) — painel com pedidos vindos do
  banco (avanço de status: Recebido → Em preparo → Pronto → Saiu para
  entrega → Entregue, com opção de remover pedidos concluídos), toggle de
  loja aberta/fechada e disponibilidade do catálogo — tudo persistido.
- **Entregador** (`/entregador`) — perfil, ganhos do dia, entrega atual e
  lista de entregas disponíveis, com aceite/confirmação gravados no banco.

Uma barra no topo (`AreaSwitcher`) permite alternar entre as 3 áreas durante
a demonstração, já que não há autenticação real bloqueando o acesso direto
pela URL.

## Estrutura do projeto

```
app/
  layout.tsx                 # layout raiz + metadata + AreaSwitcher
  page.tsx                    # tela de login (demonstrativa)
  cliente/page.tsx             # área do cliente: lista → estabelecimento → carrinho → checkout
  estabelecimento/page.tsx      # área do estabelecimento: pedidos + catálogo
  entregador/page.tsx            # área do entregador: entregas + ganhos
  globals.css                     # Tailwind + fontes (Poppins / Manrope)
components/
  AreaSwitcher.tsx                # barra para alternar entre áreas + sair
  Logo.tsx                          # ícone da moto + wordmark IRÁ (manual de marca)
  Header.tsx                       # logo IRÁ, busca e ícone do carrinho
  CategoryGrid.tsx                  # grade de categorias (ícone + cor) usada na home
  BottomNav.tsx                      # navegação inferior mobile (Início/Buscar/...)
  EstablishmentCard.tsx             # card da lista de estabelecimentos
  EstablishmentBanner.tsx            # banner + info do estabelecimento
  EstablishmentPage.tsx               # composição: banner + categorias + produtos (busca no Supabase)
  CategorySection.tsx                  # abas de categoria (retas, dinâmicas por segmento)
  ProductCard.tsx                       # card de produto com botão "Adicionar"
  Cart.tsx                               # carrinho lateral (quantidade, remover, totais)
  CheckoutModal.tsx                       # formulário de finalização (cria pedido no Supabase)
  establishment-area/
    OrderCard.tsx                          # card de pedido: avança status / remove concluído
    MenuItemRow.tsx                          # linha de produto com toggle de disponibilidade
  delivery-area/
    DeliveryCard.tsx                          # card de entrega disponível/atual
    EarningsSummary.tsx                         # resumo de entregas e ganhos do dia
  ui/
    button.tsx, input.tsx                        # primitivos estilo shadcn/ui
    loading-state.tsx, error-state.tsx             # estados de carregamento/erro reutilizáveis
lib/
  types.ts                                        # tipos (Establishment, Product, Order...)
  categories.ts                                     # categorias (ícone + cor) do manual de marca
  utils.ts                                          # cn() e formatação de moeda (currency)
  supabase/
    client.ts                                        # client do browser (chave anon)
    server.ts                                          # client do servidor (service role, uso futuro)
  data/
    establishments.ts, products.ts, orders.ts,          # camada de acesso a dados (1 função por
    delivery.ts                                           # operação; ponto único a mudar por tabela)
supabase/
  schema.sql                                             # tabelas + Row Level Security
  seed.sql                                                # dados de demonstração
```

## Próximos passos (fora do escopo deste MVP)

A estrutura já foi pensada para receber, sem reescrever nada:

- **Autenticação real** com Supabase Auth no lugar do login demonstrativo
  (trocar `app/page.tsx` para usar `supabase.auth.signInWithPassword` etc.)
- **Diferentes níveis de acesso**, apertando as políticas de RLS em
  `supabase/schema.sql` para checar `auth.uid()` por papel (cliente/
  estabelecimento/entregador) em vez de `using (true)`
- **Novas tabelas**, copiando o padrão de `lib/data/*.ts`
- **Painel administrativo** (ex.: dashboard com métricas do app, visto no
  manual de marca) usando `lib/supabase/server.ts` para consultas
  privilegiadas
- **Formulários e novas páginas** de cadastro (ex.: um estabelecimento
  cadastrar seu próprio catálogo)
- **Integrações com APIs** externas (pagamento, mapa, notificações)
