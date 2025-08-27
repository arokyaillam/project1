import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TrendingUp, Database, Activity, Settings } from 'lucide-react';

const API_BASE_URL = 'http://localhost:3000';

export function Dashboard() {
  const [healthStatus, setHealthStatus] = useState<string>('checking...');
  const [cacheKey, setCacheKey] = useState('');
  const [cacheValue, setCacheValue] = useState('');
  const [cacheResult, setCacheResult] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      const data = await response.json();
      setHealthStatus(data.status || 'unknown');
    } catch (error) {
      setHealthStatus('error');
    }
  };

  const testCache = async () => {
    if (!cacheKey || !cacheValue) {
      setError('Please enter both key and value');
      return;
    }

    try {
      setError('');
      const token = localStorage.getItem('auth_token');
      
      // Set cache value
      const setResponse = await fetch(`${API_BASE_URL}/cache`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          key: cacheKey,
          value: cacheValue,
          ttl: 300, // 5 minutes
        }),
      });

      if (setResponse.ok) {
        // Get cache value
        const getResponse = await fetch(`${API_BASE_URL}/cache/${cacheKey}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        const data = await getResponse.json();
        setCacheResult(JSON.stringify(data, null, 2));
      } else {
        setError('Failed to set cache value');
      }
    } catch (error) {
      setError('Cache operation failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Trading Dashboard
        </h2>
        <p className="text-gray-600">
          Welcome to your algo trading platform. Monitor your strategies and manage your portfolio.
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {healthStatus === 'ok' ? (
                <span className="text-green-600">Healthy</span>
              ) : healthStatus === 'error' ? (
                <span className="text-red-600">Error</span>
              ) : (
                <span className="text-yellow-600">Checking...</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Backend API status
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Strategies</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              Trading algorithms running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Portfolio Value</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$0.00</div>
            <p className="text-xs text-muted-foreground">
              Total portfolio value
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's P&L</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$0.00</div>
            <p className="text-xs text-muted-foreground">
              Profit & Loss today
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Cache Testing */}
      <Card>
        <CardHeader>
          <CardTitle>Cache System Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cache-key">Cache Key</Label>
              <Input
                id="cache-key"
                placeholder="Enter cache key"
                value={cacheKey}
                onChange={(e) => setCacheKey(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cache-value">Cache Value</Label>
              <Input
                id="cache-value"
                placeholder="Enter cache value"
                value={cacheValue}
                onChange={(e) => setCacheValue(e.target.value)}
              />
            </div>
          </div>
          
          <Button onClick={testCache} className="w-full md:w-auto">
            Test Cache
          </Button>
          
          {cacheResult && (
            <div className="mt-4">
              <Label>Cache Result:</Label>
              <pre className="mt-2 p-3 bg-gray-100 rounded-md text-sm overflow-x-auto">
                {cacheResult}
              </pre>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Coming Soon */}
      <Card>
        <CardHeader>
          <CardTitle>Coming Soon</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Strategy Builder</h3>
              <p className="text-sm text-gray-600">
                Visual interface to create and backtest trading strategies
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Market Data</h3>
              <p className="text-sm text-gray-600">
                Real-time market data feeds and historical analysis
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h3 className="font-semibold mb-2">Risk Management</h3>
              <p className="text-sm text-gray-600">
                Advanced risk controls and position sizing tools
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
