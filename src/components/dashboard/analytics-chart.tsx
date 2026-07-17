'use client'

import * as React from 'react'
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'
import { cn } from '@/lib/utils'
import { TrendingUp } from 'lucide-react'

interface AnalyticsChartProps {
  data: { day: string; value: number }[]
  title?: string
  color?: string
}

export function AnalyticsChart({ data, title = 'Productivity Trend', color = 'var(--primary)' }: AnalyticsChartProps) {
  return (
    <Card className="flex flex-col h-full bg-[var(--card)]/60 backdrop-blur-md border-[var(--border)]/50 shadow-xl overflow-hidden">
      <CardHeader className="pb-2 border-b border-[var(--border)]/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-[var(--primary)]/10">
              <TrendingUp className="size-4 text-[var(--primary)]" />
            </div>
            <CardTitle className="text-base font-semibold">{title}</CardTitle>
          </div>
          <Link href="/analytics">
            <Badge variant="secondary" size="sm" className="cursor-pointer hover:bg-[var(--primary)] hover:text-white transition-colors">
              Detailed Report
            </Badge>
          </Link>
        </div>
      </CardHeader>
      <CardBody className="pt-6 pb-2 px-2 flex-1 min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.4} />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} 
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} 
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'var(--card)', 
                borderColor: 'var(--border)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)'
              }}
              itemStyle={{ color: 'var(--foreground)' }}
            />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={color} 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorValue)" 
              animationDuration={1500}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardBody>
    </Card>
  )
}
