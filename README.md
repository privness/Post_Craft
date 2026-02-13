# PostCraft AI — Generador de contenido para redes sociales

## Despliegue en Vercel (5 minutos)

### Paso 1: Sube el código a GitHub

1. Crea una cuenta en [github.com](https://github.com) si no tienes
2. Crea un repositorio nuevo → "postcraft-ai" → público o privado
3. Sube todos los archivos de esta carpeta al repositorio:

```bash
cd postcraft-app
git init
git add .
git commit -m "PostCraft AI v1"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/postcraft-ai.git
git push -u origin main
```

O más fácil: arrastra la carpeta entera a la interfaz web de GitHub.

### Paso 2: Consigue tu API key de Anthropic

1. Ve a [console.anthropic.com](https://console.anthropic.com)
2. Regístrate / inicia sesión
3. Ve a "API Keys" → "Create Key"
4. Copia la key (empieza por `sk-ant-...`)
5. Añade saldo: mínimo $5 para empezar (da para ~1.500 generaciones)

### Paso 3: Despliega en Vercel

1. Ve a [vercel.com](https://vercel.com) → "Sign Up" con tu cuenta de GitHub
2. Click "Add New Project"
3. Selecciona tu repositorio "postcraft-ai"
4. **IMPORTANTE** — Antes de hacer deploy, añade la variable de entorno:
   - Click "Environment Variables"
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-...` (tu key)
   - Click "Add"
5. Click "Deploy"
6. Espera 1-2 minutos → tu app está en `postcraft-ai.vercel.app`

### Paso 4: Dominio personalizado (opcional)

1. Compra un dominio en [Namecheap](https://namecheap.com) (~10€/año)
   - Sugerencias: postcraft.ai, postcraftai.com, postcraft.es
2. En Vercel → Settings → Domains → Añade tu dominio
3. Configura los DNS según las instrucciones de Vercel

## Estructura del proyecto

```
postcraft-app/
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.js      ← Backend: llama a Claude API (tu key segura aquí)
│   ├── globals.css            ← Tailwind CSS
│   ├── layout.js              ← SEO metadata
│   └── page.js                ← Frontend: landing + app
├── package.json
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
└── README.md
```

## Costes

| Concepto | Coste |
|----------|-------|
| Vercel hosting | GRATIS (plan hobby) |
| Dominio | ~10€/año (opcional) |
| Claude API | ~$0.003/generación (~$5 = 1.500 generaciones) |

## Para conectar Stripe (cobros reales)

Cuando quieras activar los pagos:

1. Crea cuenta en [stripe.com](https://stripe.com)
2. Crea 2 productos: Starter (9€/mes) y Pro (29€/mes)
3. Instala `stripe` y `@stripe/stripe-js` en el proyecto
4. Crea un API route `/api/checkout` que genere sesiones de pago
5. Conecta el botón "Elegir" del modal de precios al checkout de Stripe

## Coste vs Ingreso estimado

- 100 usuarios free (3 gen) = 300 generaciones = ~$0.90 de API
- 10 usuarios Starter (9€/mes) = 90€/mes - ~$1.50 API = 88€ beneficio
- 5 usuarios Pro (29€/mes) = 145€/mes - ~$5 API = 140€ beneficio
- **Total con 115 usuarios: ~228€/mes de beneficio neto**

El negocio es rentable desde el primer usuario de pago.
