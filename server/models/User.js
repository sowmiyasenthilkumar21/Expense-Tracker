import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  monthlySalary: { type: Number, default: 5000 },
  monthlyBudget: { type: Number, default: 2000 },
  profilePic: { type: String, default: '' },
  budgetAlertThreshold: { type: Number, default: 80 },
  budgetAlertsEnabled: { type: Boolean, default: true }
}, {
  timestamps: true
});

// Automatically transform _id to id when returned as JSON
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

export const User = mongoose.model('User', userSchema);
