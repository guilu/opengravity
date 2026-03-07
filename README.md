# 🌌 OpenGravity

**OpenGravity** es un agente de IA personal, privado y modular, diseñado para ejecutarse localmente y ser controlado exclusivamente a través de **Telegram**. 

A diferencia de otras soluciones, OpenGravity no es un fork; es una implementación propia en TypeScript enfocada en la simplicidad, la seguridad y el control total del usuario sobre sus datos.

## 🚀 Características

- **🔗 Interfaz Única:** Comunicación completa vía Telegram (long polling).
- **🧠 Cerebro Adaptable:** Soporte para modelos de lenguaje avanzados (Groq, OpenRouter).
- **🛠️ Herramientas Locales:** Capacidad para ejecutar funciones en tu máquina (ej. consultar la hora, el tiempo, etc.).
- **☁️ Memoria Persistente:** Historial de conversaciones sincronizado en **Firebase Firestore**.
- **🎙️ Transcripción de Audio:** Entiende mensajes de voz y audios mediante **Groq Whisper v3**.
- **🛡️ Seguridad:** Whitelist de usuarios por ID de Telegram y gestión de secretos por `.env`.
- **✨ Experiencia en Terminal:** Logs descriptivos con emojis para una monitorización amigable.

## 🛠️ Stack Tecnológico

- **TypeScript** (ES Modules)
- **grammY** (Telegram Bot Framework)
- **Firebase Admin SDK** (Firestore)
- **Groq SDK** (LLM & Whisper)
- **Axios** (Descarga de archivos)
- **Zod & Dotenv** (Configuración segura)

## 📋 Comandos Disponibles

- `/start`: Saludo inicial y presentación del agente.
- `/models`: Lista todos los modelos de chat disponibles en tu cuenta de Groq.
- `/clear`: Borra el historial de navegación de la sesión actual en la nube.

## ⚙️ Configuración

1. **Requisitos:** Node.js (v18+) y una cuenta de Firebase/Groq.
2. **Instalación:**
   ```bash
   npm install
   ```
3. **Variables de Entorno:** Copia el archivo `.env.example` a `.env` y rellena tus credenciales.
4. **Firebase:** Coloca tu archivo `service-account.json` en la raíz del proyecto.
5. **Ejecución:**
   ```bash
   # Desarrollo
   npm run dev
   # Construcción
   npm run build
   # Producción
   npm start
   ```

---
*Desarrollado con ❤️ para el control total de tu IA personal.*
