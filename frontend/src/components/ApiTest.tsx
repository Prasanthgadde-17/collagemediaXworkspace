import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  healthAPI, 
  jobsAPI, 
  feedAPI, 
  newsAPI, 
  authAPI,
  profileAPI 
} from '@/lib/api';

interface ApiTestResult {
  endpoint: string;
  status: 'idle' | 'loading' | 'success' | 'error';
  data?: any;
  error?: string;
}

export default function ApiTest() {
  const [results, setResults] = useState<ApiTestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const testEndpoints = [
    { name: 'Health Check', api: () => healthAPI.check() },
    { name: 'Get Jobs', api: () => jobsAPI.getAll({ limit: 3 }) },
    { name: 'Get Feed Posts', api: () => feedAPI.getAll({ limit: 3 }) },
    { name: 'Get Tech News', api: () => newsAPI.getAll({ limit: 3 }) },
    { name: 'Get Current User', api: () => authAPI.getCurrentUser() },
    { name: 'Get Profile', api: () => profileAPI.getById(1) },
  ];

  const runAllTests = async () => {
    setIsRunning(true);
    const newResults: ApiTestResult[] = [];

    for (const endpoint of testEndpoints) {
      const result: ApiTestResult = {
        endpoint: endpoint.name,
        status: 'loading'
      };

      setResults(prev => [...prev, result]);

      try {
        const data = await endpoint.api();
        newResults.push({
          endpoint: endpoint.name,
          status: 'success',
          data
        });
      } catch (error) {
        newResults.push({
          endpoint: endpoint.name,
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    setResults(newResults);
    setIsRunning(false);
  };

  const clearResults = () => {
    setResults([]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'bg-green-100 text-green-800';
      case 'error': return 'bg-red-100 text-red-800';
      case 'loading': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'loading': return '⏳';
      default: return '⏸️';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🧪 API Integration Test
            <Badge variant="outline">Backend Connected</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            Test the integration between your frontend and backend APIs. 
            This demonstrates that all API endpoints are working correctly.
          </p>
          
          <div className="flex gap-4">
            <Button 
              onClick={runAllTests} 
              disabled={isRunning}
              className="bg-green-600 hover:bg-green-700"
            >
              {isRunning ? 'Running Tests...' : '🚀 Run All API Tests'}
            </Button>
            
            <Button 
              onClick={clearResults} 
              variant="outline"
              disabled={results.length === 0}
            >
              🗑️ Clear Results
            </Button>
          </div>
        </CardContent>
      </Card>

      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>📊 Test Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {results.map((result, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{result.endpoint}</h4>
                    <Badge className={getStatusColor(result.status)}>
                      {getStatusIcon(result.status)} {result.status}
                    </Badge>
                  </div>
                  
                  {result.status === 'success' && result.data && (
                    <div className="bg-green-50 p-3 rounded border">
                      <pre className="text-sm overflow-auto">
                        {JSON.stringify(result.data, null, 2)}
                      </pre>
                    </div>
                  )}
                  
                  {result.status === 'error' && result.error && (
                    <div className="bg-red-50 p-3 rounded border text-red-700">
                      <strong>Error:</strong> {result.error}
                    </div>
                  )}
                  
                  {result.status === 'loading' && (
                    <div className="bg-yellow-50 p-3 rounded border text-yellow-700">
                      Testing endpoint...
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>🔗 API Endpoints Available</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold mb-2">Core APIs</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Authentication (/api/auth/*)</li>
                <li>• User Management (/api/users/*)</li>
                <li>• Social Feed (/api/feed/*)</li>
                <li>• Job Listings (/api/jobs/*)</li>
                <li>• User Profiles (/api/profile/*)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Feature APIs</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Messaging (/api/messages/*)</li>
                <li>• Tech News (/api/news/*)</li>
                <li>• Community (/api/community/*)</li>
                <li>• Explore (/api/explore/*)</li>
                <li>• Connections (/api/connections/*)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
