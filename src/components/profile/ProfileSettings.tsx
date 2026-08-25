import React, { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useExpenses } from '../../context/ExpenseContext';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Camera, ShieldAlert, BadgeDollarSign, Sparkles } from 'lucide-react';

export const ProfileSettings: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const { addToast } = useExpenses();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [monthlySalary, setMonthlySalary] = useState(user?.monthlySalary.toString() || '');
  const [monthlyBudget, setMonthlyBudget] = useState(user?.monthlyBudget.toString() || '');
  const [threshold, setThreshold] = useState(user?.budgetAlertThreshold.toString() || '80');
  const [alertsEnabled, setAlertsEnabled] = useState(user?.budgetAlertsEnabled ?? true);
  const [profilePic, setProfilePic] = useState(user?.profilePic || '');
  
  const [isSaving, setIsSaving] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Limit file size to 800KB for base64 storage limits
    if (file.size > 800 * 1024) {
      addToast('error', 'Image Too Large', 'Please upload an image smaller than 800KB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (reader.result) {
        setProfilePic(reader.result as string);
        addToast('info', 'Avatar Selected', 'Click Save Changes to commit the new profile picture.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!name.trim()) {
      addToast('error', 'Validation Error', 'Name cannot be empty.');
      return;
    }

    const salary = parseFloat(monthlySalary);
    const budget = parseFloat(monthlyBudget);
    const alertThreshold = parseInt(threshold);

    if (isNaN(salary) || salary <= 0) {
      addToast('error', 'Validation Error', 'Monthly Salary must be a positive number.');
      return;
    }

    if (isNaN(budget) || budget <= 0) {
      addToast('error', 'Validation Error', 'Monthly Budget must be a positive number.');
      return;
    }

    if (isNaN(alertThreshold) || alertThreshold < 10 || alertThreshold > 100) {
      addToast('error', 'Validation Error', 'Threshold must be between 10% and 100%.');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
        monthlySalary: salary,
        monthlyBudget: budget,
        budgetAlertThreshold: alertThreshold,
        budgetAlertsEnabled: alertsEnabled,
        profilePic: profilePic || undefined,
      });
      addToast('success', 'Profile Saved', 'Your settings have been updated successfully.');
    } catch (err) {
      addToast('error', 'Save Failed', 'Could not save profile changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold text-foreground">Account Profile Settings</h2>
        <p className="text-xs text-muted-foreground mt-0.5 font-medium">
          Customize your finance targets, email notification options, and profile avatar.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Avatar Upload */}
        <Card className="flex flex-col items-center justify-center p-6 text-center border-border/80 shadow-sm">
          <div className="relative group cursor-pointer" onClick={triggerFileInput}>
            {profilePic ? (
              <img
                src={profilePic}
                alt="Avatar"
                className="h-28 w-28 rounded-full object-cover border-2 border-primary/20 hover:border-primary transition-all duration-300 shadow-md"
              />
            ) : (
              <div className="h-28 w-28 rounded-full bg-primary/10 text-primary border-2 border-primary/20 flex items-center justify-center font-extrabold text-2xl group-hover:border-primary transition-all duration-300">
                {user ? getInitials(user.name) : 'U'}
              </div>
            )}
            <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
              <Camera className="h-6 w-6" />
            </div>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />
          <h3 className="text-sm font-bold text-foreground mt-4">{user?.name}</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{user?.email}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={triggerFileInput}
            className="mt-4 text-xs font-semibold"
          >
            Upload Avatar
          </Button>
          <span className="text-[10px] text-muted-foreground mt-2">Max limit: 800KB (JPG, PNG)</span>
        </Card>

        {/* Right Side: Configuration Form */}
        <form onSubmit={handleSave} className="md:col-span-2 space-y-6">
          <Card className="border-border/80 shadow-sm bg-card p-6 space-y-5">
            <h3 className="text-sm font-bold border-b border-border/40 pb-2 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-primary" />
              Personal Profile Info
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </Card>

          <Card className="border-border/80 shadow-sm bg-card p-6 space-y-5">
            <h3 className="text-sm font-bold border-b border-border/40 pb-2 flex items-center gap-1.5">
              <BadgeDollarSign className="h-4 w-4 text-primary" />
              Monthly Finance Constraints
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Estimated Monthly Income ($)"
                type="number"
                min="1"
                placeholder="5000"
                value={monthlySalary}
                onChange={(e) => setMonthlySalary(e.target.value)}
                required
              />
              <Input
                label="Monthly Budget Limit ($)"
                type="number"
                min="1"
                placeholder="2000"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                required
              />
            </div>
          </Card>

          <Card className="border-border/80 shadow-sm bg-card p-6 space-y-5">
            <h3 className="text-sm font-bold border-b border-border/40 pb-2 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-primary" />
              Budget Threshold Notifications
            </h3>

            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-foreground">Real-Time Alert Prompts</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    Trigger toast reminders when spending matches threshold limit.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={alertsEnabled}
                  onChange={(e) => setAlertsEnabled(e.target.checked)}
                  className="h-4.5 w-4.5 text-primary focus:ring-primary rounded border-border"
                />
              </div>

              {alertsEnabled && (
                <div className="animate-fade-in">
                  <Input
                    label="Alert Warning Threshold (%)"
                    type="number"
                    min="10"
                    max="100"
                    placeholder="80"
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    helperText="Warning alerts show once spending exceeds this % of your budget."
                  />
                </div>
              )}
            </div>
          </Card>

          {/* Danger Zone */}
          <Card className="border-destructive/30 shadow-sm bg-destructive/5 dark:bg-destructive/5 p-6 space-y-5">
            <h3 className="text-sm font-bold border-b border-destructive/20 pb-2 text-destructive flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4" />
              Danger Zone
            </h3>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-foreground">Reset All Local Storage Data</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  Completely wipe all stored users, preferences, and logged transactions from this browser. This action cannot be undone.
                </p>
              </div>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => {
                  if (window.confirm("Are you sure you want to completely wipe all transactions and account settings? This will delete all mock records and log you out immediately.")) {
                    localStorage.clear();
                    window.location.reload();
                  }
                }}
                className="text-xs font-semibold shrink-0"
              >
                Reset Database
              </Button>
            </div>
          </Card>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
