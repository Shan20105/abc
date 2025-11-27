// frontend/app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch"; // <--- NEW
import { Label } from "@/components/ui/label";   // <--- NEW
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from 'next/navigation';
export default function Dashboard() {
  const [data, setData] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalCollected: 0, totalPending: 0, failedTx: 0 });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [devMode, setDevMode] = useState(false); // <--- NEW: State for Dev Mode
  const [statusFilter, setStatusFilter] = useState("ALL");
  const router = useRouter();
  // Fetch Logic (Same as before)
  useEffect(() => {
    fetch('http://localhost:3000/transactions?limit=10')
      .then((res) => res.json())
      .then((json) => { setData(json.data); setLoading(false); });

    fetch('http://localhost:3000/transactions/stats')
      .then((res) => res.json())
      .then((json) => setStats(json));
    
  }, []);
  useEffect(() => {
  // Pass the status filter to the API
  fetch(`http://localhost:3000/transactions?limit=10&status=${statusFilter}`)
    .then((res) => res.json())
    .then((json) => { setData(json.data); setLoading(false); });

  // ... stats fetch ...
}, [statusFilter]); // <--- Add dependency here

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch('http://localhost:3000/transactions/export', { method: 'POST' });
      const json = await res.json();
      alert(`✅ Job ID: ${json.jobId}`);
    } catch { alert("Failed"); } finally { setExporting(false); }
  };

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-screen font-sans">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Payments Analysis</h1>
          <div className="text-sm text-slate-500">Admin View</div>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* --- NEW: Developer Toggle --- */}
          <div className="flex items-center space-x-2 bg-white p-2 rounded-lg border shadow-sm">
            <Switch id="dev-mode" checked={devMode} onCheckedChange={setDevMode} />
            <Label htmlFor="dev-mode" className="text-sm font-medium">Developer Mode</Label>
          </div>
          {/* ----------------------------- */}
          {/* Status Filter */}
<Select onValueChange={setStatusFilter} defaultValue="ALL">
  <SelectTrigger className="w-[180px]">
    <SelectValue placeholder="Filter Status" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="ALL">All Transactions</SelectItem>
    <SelectItem value="SUCCESS">Success</SelectItem>
    <SelectItem value="FAILED">Failed</SelectItem>
    <SelectItem value="PENDING">Pending</SelectItem>
  </SelectContent>
</Select>

          <Button onClick={handleExport} disabled={exporting}>
            {exporting ? 'Starting...' : 'Export to CSV'}
          </Button>
        </div>
      </div>

      {/* Metrics Section (Hidden in Dev Mode to focus on bugs?) - Optional, keeping it for now */}
      <div className="grid gap-4 md:grid-cols-3">
         {/* ... (Keep your existing metric cards code here) ... */}
         {/* For brevity, I am assuming you kept the Cards code from the previous step */}
         <Card><CardHeader><CardTitle className="text-sm text-gray-500">Total Collected</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-green-600">₹{Number(stats.totalCollected).toLocaleString()}</div></CardContent></Card>
         <Card><CardHeader><CardTitle className="text-sm text-gray-500">Pending Dues</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-orange-600">₹{Number(stats.totalPending).toLocaleString()}</div></CardContent></Card>
         <Card><CardHeader><CardTitle className="text-sm text-gray-500">Failed Transactions</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-red-600">{stats.failedTx}</div></CardContent></Card>
      </div>

      {/* Data Table */}
      <Card className="col-span-3 border-none shadow-md">
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Status</TableHead>
                {/* --- NEW: Conditional Header --- */}
                {devMode && <TableHead className="text-red-500 w-[300px]">Debug Logs</TableHead>}
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={6}>Loading...</TableCell></TableRow>
              ) : (
                data.map((tx: any) => (
                  <TableRow 
                  key={tx.id}
                  className="cursor-pointer hover:bg-slate-100"
                  onClick={() => router.push(`/transactions/${tx.id}`)}
                  >
                    <TableCell>
                      <div className="font-medium">{tx.bill?.student?.name}</div>
                      <div className="text-xs text-gray-500">{tx.bill?.student?.rollNumber}</div>
                    </TableCell>
                    <TableCell className="font-bold">₹{tx.amount}</TableCell>
                    <TableCell className="uppercase text-xs">{tx.paymentMethod}</TableCell>
                    <TableCell>
                      <Badge variant={tx.status === 'SUCCESS' ? 'default' : 'destructive'}>
                        {tx.status}
                      </Badge>
                    </TableCell>

                    {/* --- NEW: Conditional Debug Column --- */}
                    {devMode && (
                      <TableCell className="font-mono text-xs text-red-600 bg-red-50 p-2 rounded">
                        {tx.status === 'FAILED' ? (
                           // In a real app, this parses the JSON errorLog
                           tx.errorLog || '{"error": "Unknown Gateway Error"}' 
                        ) : (
                          <span className="text-gray-300">-</span>
                        )}
                      </TableCell>
                    )}

                    <TableCell className="text-gray-500 text-sm">
                        {new Date(tx.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}