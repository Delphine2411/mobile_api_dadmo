// utils/smsService.js
import { Vonage } from '@vonage/server-sdk';
import dotenv from 'dotenv';

dotenv.config();

const vonage = new Vonage({
  apiKey: process.env.VONAGE_API_KEY,
  apiSecret: process.env.VONAGE_API_SECRET,
});

export const sendSMS = async (to, text) => {
  try {
    const from = 'DADAMO'; // ✅ ton expéditeur personnalisé
    const response = await vonage.sms.send({ to, from, text });

    const message = response.messages?.[0];
    if (message.status !== '0') {
      console.error(`❌ Erreur Vonage (${message.status}): ${message['error-text']}`);
      throw new Error(`Vonage SMS failed: ${message['error-text']}`);
    }

    console.log(`✅ SMS envoyé à ${to}: ${text}`);
    return true;
  } catch (err) {
    console.error("❌ Erreur lors de l’envoi du SMS :", err);
    return false;
  }
};
