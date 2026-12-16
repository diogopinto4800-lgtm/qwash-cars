# Qwash Cars - Booking System

Site profissional de detalhamento automotivo com sistema de marcações online.

## 🚀 Deploy Gratuito - Render.com

Este projeto está configurado para deployment gratuito no [Render.com](https://render.com).

### Passos para Deployment:

1. **Criar repositório GitHub** (ou usar existente):
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/SEU_USUARIO/qwash-cars.git
   git push -u origin main
   ```

2. **Deploy no Render.com**:
   - Acesse https://dashboard.render.com
   - Clique em "New" → "Web Service"
   - Conecte ao seu repositório GitHub
   - Configure:
     - **Name**: qwash-cars
     - **Region**: 선택 (Freemium)
     - **Branch**: main
     - **Build Command**: `npm install`
     - **Start Command**: `node server.js` (ou `node index.js` se preferir)
   - Clique em "Create Web Service"

3. **Configurar Variáveis de Ambio (Opcional)**:
   No painel do Render → "Environment" → "Add Environment Variable":
   - `GMAIL_APP_PASSWORD` = sua_senha_de_app_do_gmail_aqui

### ⚙️ Configuração Local

```bash
# Instalar dependências
npm install

# Criar .env
echo "GMAIL_APP_PASSWORD=sua_senha_de_app_do_gmail_aqui" > .env

# Iniciar o servidor
node server.js

# Acesse em: http://localhost:3000
```

### 🔧 Características

- ✅ Booking form com notificação por email
- ✅ Sistema de avaliações de clientes
- ✅ Painel de administração
- ✅ Tradução PT/EN
- ✅ Galeria de trabalhos
- ✅ Anúncios via email

### 📧 Configuração de Email

Para receber notificações por email, configure uma senha de app do Gmail:
1. Ative 2FA na sua conta Google
2. Crie senha de app em: https://myaccount.google.com/apppasswords
3. Atualize `.env` com a senha de app

### 🛡️ Segurança

- Acesso admin protegido por senha (ADMIN1)
- CORS configurado para produção
- Upload de imagens com validação

### 📱 Acesso Móvel

O site detecta automaticamente a IP local e permite acesso via telemóvel:
```
http://[IP_LOCAL]:3000
```

### 🎨 Design

- Tema moderno em preto e vermelho
- Responsivo para dispositivos móveis
- Animações GSAP e Lenis scroll suave
- Partículas de fundo dinâmicas

## 📄 Estrutura do Projeto

```
qwash-cars/
├── public/              # Arquivos estáticos
│   ├── index.html       # Página principal
│   ├── admin.html       # Painel de administração
│   ├── styles.css       # Estilos CSS
│   ├── scripts.js       # JavaScript interativo
│   └── assets/          # Imagens
├── server.js            # Servidor Node.js
├── bookings.json        # Dados de marcações
├── package.json         # Dependências npm
└── .env                 # Variáveis de ambiente
```

## 🔗 Dependências

- express: 5.3.0
- nodemailer: 10.6.7
- cors: 2.8.6
- dotenv: 18.0.10
- multer: 2.5.0
- sharp: 0.35.6

## 📞 Suporte

Para dúvidas ou problems, contacte: diogopinto2800@gmail.com