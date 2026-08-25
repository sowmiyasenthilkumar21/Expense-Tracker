import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // Format YYYY-MM-DD
  category: { type: String, required: true },
  type: { type: String, enum: ['expense', 'income'], required: true },
  amount: { type: Number, required: true },
  paymentMode: { type: String, required: true },
  description: { type: String, required: true },
  notes: { type: String, default: '' }
}, {
  timestamps: true
});

// Automatically transform _id to id when returned as JSON
expenseSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    ret.userId = ret.userId.toString(); // Also serialize userId as a string
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const Expense = mongoose.model('Expense', expenseSchema);
