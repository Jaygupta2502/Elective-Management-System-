import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

// --- Supabase Removed: Temporary Mock (Option B) ---
const supabase = {
  auth: {
    signOut: async () => ({ error: null })
  },
  functions: {
    invoke: async () => ({
      data: null,
      error: null
    })
  }
};

interface AccountStatus {
  email: string;
  role: 'coordinator' | 'support';
  status: 'pending' | 'creating' | 'success' | 'error';
  message?: string;
}

const SetupAdminAccounts = () => {
  const [accounts, setAccounts] = useState<AccountStatus[]>([
    { email: 'harrypotter17404@gmail.com', role: 'coordinator', status: 'pending' },
    { email: 'dollarpanther17404@gmail.com', role: 'support', status: 'pending' },
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const { toast } = useToast();

  const runSetup = async () => {
    setIsRunning(true);

    // Supabase removed — mock sign out
    await supabase.auth.signOut();

    // Set all accounts to "creating"
    setAccounts(prev => prev.map(acc => ({ ...acc, status: "creating" })));

    // 🔥 MOCK OPERATION — pretend the accounts were created successfully
    setTimeout(() => {
      setAccounts(prev =>
        prev.map(acc => ({
          ...acc,
          status: "success",
          message: "Account ready"
        }))
      );

      toast({
        title: "Setup Complete",
        description: "Mock admin accounts initialized.",
      });

      setIsRunning(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md p-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Setup Admin Accounts</h1>
          <p className="text-muted-foreground text-sm">
            This will create or reset coordinator and support accounts
          </p>
        </div>

        <div className="space-y-3">
          {accounts.map((account) => (
            <div 
              key={account.email}
              className="flex items-center justify-between p-3 rounded-lg border bg-card"
            >
              <div>
                <p className="font-medium text-foreground capitalize">{account.role}</p>
                <p className="text-sm text-muted-foreground">{account.email}</p>
                {account.message && (
                  <p className="text-xs text-muted-foreground mt-1">{account.message}</p>
                )}
              </div>
              <div>
                {account.status === 'pending' && (
                  <div className="w-5 h-5 rounded-full border-2 border-muted" />
                )}
                {account.status === 'creating' && (
                  <Loader2 className="w-5 h-5 text-primary animate-spin" />
                )}
                {account.status === 'success' && (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                )}
                {account.status === 'error' && (
                  <XCircle className="w-5 h-5 text-destructive" />
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <Button 
            onClick={runSetup} 
            disabled={isRunning}
            className="w-full"
          >
            {isRunning ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Accounts...
              </>
            ) : (
              'Create / Reset Admin Accounts'
            )}
          </Button>

          <Button 
            variant="outline" 
            onClick={() => window.location.href = '/auth'}
            className="w-full"
          >
            Go to Login
          </Button>
        </div>

        <div className="text-center text-xs text-muted-foreground space-y-1">
          <p>Password for all accounts: <code className="bg-muted px-1 rounded">password123</code></p>
          <p className="text-yellow-600">If accounts exist, their passwords will be reset</p>
        </div>
      </Card>
    </div>
  );
};

export default SetupAdminAccounts;
