import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      // options actuelles par défaut pour mongoose v7
    });
    console.log('✅ MongoDB connecté avec succès');
  } catch (error) {
    console.error('Erreur de connexion MongoDB :', error);
    throw error;
  }
};

export default connectDB;
