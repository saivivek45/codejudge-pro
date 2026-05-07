import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const mongoUrl = process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/codejudge';

const connectDB = async () => {
  try {
    await mongoose.connect(mongoUrl, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MONGO DB CONNECTION SUCCESSFUL');
  } catch (error) {
    console.error('MONGO DB CONNECTION FAILURE', error.message);
  }
};

export default connectDB;
