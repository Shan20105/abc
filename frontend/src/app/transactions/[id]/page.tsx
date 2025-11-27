'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function TransactionDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [tx, setTx] = useState<any>(null);

  useEffect(() => {
    if (!id) return; // Guard clause

    fetch(`http://localhost:3000/transactions/${id}`)
      .then((res) => res.json())
      .then((data: any) => setTx(data)) // Added ': any' to fix type error
      .catch((err) => console.error("Error fetching transaction:", err));
  }, [id]);

  if (!tx) return <div className="p-10">Loading Receipt...</div>;

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 p-4">
      <Card className="w-full max-w-lg shadow-lg">
        <CardHeader className="border-b bg-slate-50">
          <div className="flex justify-between items-center">
            <CardTitle>Transaction Receipt</CardTitle>
            <Badge variant={tx.status === 'SUCCESS' ? 'default' : 'destructive'}>
              {tx.status}
            </Badge>
          </div>
          <div className="text-sm text-gray-500">ID: {tx.id}</div>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          
          {/* Amount Section */}
          <div className="text-center">
            <div className="text-sm text-gray-500">Total Amount Paid</div>
            <div className="text-4xl font-bold tracking-tight text-slate-900">
              ₹{tx.amount}
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="font-medium text-gray-500">Student Name</div>
              <div>{tx.bill?.student?.name}</div>
            </div>
            <div>
              <div className="font-medium text-gray-500">Roll Number</div>
              <div>{tx.bill?.student?.rollNumber}</div>
            </div>
            <div>
              <div className="font-medium text-gray-500">Payment Method</div>
              <div>{tx.paymentMethod}</div>
            </div>
            <div>
              <div className="font-medium text-gray-500">Date</div>
              <div>{new Date(tx.createdAt).toLocaleString()}</div>
            </div>
          </div>

          {/* Action */}
          <Button className="w-full" onClick={() => router.back()}>
            Go Back
          </Button>

        </CardContent>
      </Card>
    </div>
  );
}