import admin from 'firebase-admin';
import { ENV } from '../config.js';
import fs from 'fs';

// Initialize Firebase Admin
if (!admin.apps.length) {
  try {
    const serviceAccountPath = ENV.GOOGLE_APPLICATION_CREDENTIALS;
    
    if (!fs.existsSync(serviceAccountPath)) {
      throw new Error(`Service account file not found at ${serviceAccountPath}`);
    }

    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log("🔥 Firebase Cloud Firestore inicializado correctamente.");
  } catch (error) {
    console.error("❌ Error al inicializar Firebase Admin:", error);
    process.exit(1);
  }
}

const db = admin.firestore();

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export const dbService = {
  async addMessage(userId: number, role: 'system' | 'user' | 'assistant', content: string) {
    try {
      const userRef = db.collection('conversations').doc(String(userId));
      await userRef.collection('messages').add({
        role,
        content,
        timestamp: admin.firestore.FieldValue.serverTimestamp()
      });
    } catch (error) {
      console.error(`Error adding message to Firestore for user ${userId}:`, error);
    }
  },

  async getHistory(userId: number, limitCount = 50): Promise<Message[]> {
    try {
      const messagesRef = db.collection('conversations')
        .doc(String(userId))
        .collection('messages');
      
      const snapshot = await messagesRef
        .orderBy('timestamp', 'asc')
        .limit(limitCount)
        .get();

      if (snapshot.empty) {
        return [];
      }

      return snapshot.docs.map(doc => ({
        role: doc.data().role as 'system' | 'user' | 'assistant',
        content: doc.data().content as string
      }));
    } catch (error) {
      console.error(`Error fetching history from Firestore for user ${userId}:`, error);
      return [];
    }
  },

  async clearHistory(userId: number) {
    try {
      const messagesRef = db.collection('conversations')
        .doc(String(userId))
        .collection('messages');
      
      const snapshot = await messagesRef.get();
      
      const batch = db.batch();
      snapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });
      
      await batch.commit();
      console.log(`🧹 Historial borrado para el usuario ${userId}`);
    } catch (error) {
      console.error(`❌ Error al borrar el historial en Firestore para ${userId}:`, error);
    }
  }
};
