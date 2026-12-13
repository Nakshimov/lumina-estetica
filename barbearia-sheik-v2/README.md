# Barbearia do Sheik v2

Site moderno e sistema de agendamento para a Barbearia do Sheik em Unaí - MG.

## 🚀 Tecnologias

- **Vanilla TypeScript** - Sem frameworks pesados, performance nativa
- **Vite** - Build tool ultrarrápido com HMR
- **CSS Custom Properties** - Design system consistente
- **PWA** - Service Worker para funcionamento offline
- **Armazenamento flexível** - Demo (localStorage), Firebase Firestore ou Google Sheets

## 📁 Estrutura do Projeto

```
barbearia-sheik-v2/
├── public/                 # Assets estáticos
│   ├── favicon.svg
│   ├── manifest.webmanifest
│   ├── sw.js              # Service Worker
│   └── store-config.json  # Configuração de armazenamento
├── src/
│   ├── components/        # Componentes reutilizáveis
│   │   ├── Header.ts
│   │   ├── ServiceCard.ts
│   │   ├── SlotPicker.ts
│   │   └── BookingForm.ts
│   ├── pages/             # Páginas da aplicação
│   │   ├── HomePage.ts
│   │   ├── BookingPage.ts
│   │   └── AdminPage.ts
│   ├── store/             # Camada de dados
│   │   ├── interfaces.ts
│   │   ├── demo-store.ts
│   │   ├── firebase-store.ts
│   │   ├── sheets-store.ts
│   │   └── index.ts
│   ├── styles/            # Estilos
│   │   ├── tokens.css     # Design tokens
│   │   └── base.css       # Estilos base + componentes
│   ├── types/             # Tipos TypeScript
│   │   └── index.ts
│   ├── utils/             # Utilitários
│   │   ├── date.ts
│   │   ├── validation.ts
│   │   └── booking-config.ts
│   └── main.ts            # Entry point
├── index.html             # Página inicial
├── agendamento.html       # Página de agendamento
├── admin/index.html       # Painel administrativo
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## 🛠️ Desenvolvimento

### Instalação

```bash
cd barbearia-sheik-v2
npm install
```

### Servidor de desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000`

### Build para produção

```bash
npm run build
```

Os arquivos otimizados serão gerados na pasta `dist/`.

### Preview do build

```bash
npm run preview
```

## ⚙️ Configuração

### Modo Demo (padrão)

Funciona imediatamente com localStorage. Os dados persistem apenas no navegador do usuário.

### Firebase Firestore

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com)
2. Ative o Firestore Database
3. Copie as credenciais do projeto
4. Edite `public/store-config.json`:

```json
{
  "mode": "firebase",
  "firebase": {
    "apiKey": "SUA_API_KEY",
    "authDomain": "SEU_PROJETO.firebaseapp.com",
    "projectId": "SEU_PROJETO",
    "appId": "SEU_APP_ID"
  }
}
```

5. Configure as regras do Firestore:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /bookings/{bookingId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasAll(['date', 'time', 'name', 'phone', 'service', 'serviceId', 'status', 'seat', 'cancelToken', 'createdAt', 'updatedAt']);
      allow update: if request.auth != null; // Apenas admin autenticado
      allow delete: if request.auth != null;
    }
  }
}
```

### Google Sheets (Apps Script)

1. Crie uma planilha no Google Sheets
2. Crie um Apps Script vinculado
3. Implemente as funções: `getAvailability`, `createBooking`, `getBooking`, `getBookingByToken`, `cancelBooking`, `updateStatus`, `getBookings`, `deleteBooking`
4. Publique como Web App (acesso: "Anyone with link")
5. Edite `public/store-config.json`:

```json
{
  "mode": "sheets",
  "sheets": {
    "scriptUrl": "https://script.google.com/macros/s/SEU_SCRIPT_ID/exec"
  }
}
```

## 🎨 Design System

### Cores

```css
--color-bg: #1e1a14;           /* Fundo principal */
--color-bg-elevated: #252019;  /* Cards elevados */
--color-panel: #302a20;        /* Painéis */
--color-ink: #fbf5e6;          /* Texto principal */
--color-muted: #cbbfa6;        /* Texto secundário */
--color-gold: #e2bd68;         /* Dourado principal */
--color-gold-light: #f5e2ae;   /* Dourado claro */
--color-gold-dim: #a38542;     /* Dourado escuro */
```

### Tipografia

- **Display**: Cinzel (títulos)
- **Body**: Manrope (textos)
- **Mono**: JetBrains Mono (código)

### Espaçamento

Base de 4px: `--space-1` (4px) até `--space-24` (96px)

## 📱 PWA

O site funciona como Progressive Web App:
- Instalável no celular/desktop
- Funciona offline (cache de assets)
- Service Worker em `public/sw.js`
- Manifest em `public/manifest.webmanifest`

## ♿ Acessibilidade

- Semântica HTML5 correta
- ARIA labels e roles
- Navegação por teclado
- Contraste WCAG AA
- Skip links
- Reduced motion support

## 🔧 Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia servidor de desenvolvimento |
| `npm run build` | Build de produção (typecheck + Vite) |
| `npm run preview` | Preview do build de produção |
| `npm run typecheck` | Verificação de tipos TypeScript |
| `npm run lint` | ESLint (se configurado) |
| `npm run format` | Prettier (se configurado) |

## 📄 Licença

Projeto privado - Barbearia do Sheik