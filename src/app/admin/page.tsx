import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Tag, Layers, Upload, TrendingUp, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const stats = [
  { label: 'Total Products', value: '—', icon: Package, color: 'text-violet-500', bg: 'bg-violet-50' },
  { label: 'Categories', value: '—', icon: Layers, color: 'text-blue-500', bg: 'bg-blue-50' },
  { label: 'Attributes', value: '—', icon: Tag, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  { label: 'Import Jobs', value: '—', icon: Upload, color: 'text-amber-500', bg: 'bg-amber-50' },
];

const recentActivity = [
  { status: 'success', message: 'Import job #12 completed — 248 products', time: '2 min ago' },
  { status: 'warning', message: 'Import job #11 partial — 3 rows failed', time: '14 min ago' },
  { status: 'info', message: 'Attribute "Screen Size" added to Mobiles', time: '1 hr ago' },
  { status: 'success', message: 'Product "iPhone 16 Pro" created', time: '2 hr ago' },
];

const statusIcon: Record<string, React.ReactNode> = {
  success: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
  warning: <AlertCircle className="h-4 w-4 text-amber-500" />,
  info: <Clock className="h-4 w-4 text-blue-500" />,
};

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Schema-driven catalog engine — all activity at a glance.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold mt-1 tracking-tight">{stat.value}</p>
                </div>
                <div className={`rounded-xl p-2.5 ${stat.bg}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                <TrendingUp className="h-3 w-3 text-emerald-500" />
                Connect your database to see live data
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Activity Feed */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.map((item, i) => (
                <div key={i} className="flex items-start gap-3 rounded-lg p-3 hover:bg-muted/50 transition-colors">
                  {statusIcon[item.status]}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{item.message}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Architecture Flow */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold">System Flow</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {[
                { label: 'Tenant Context', status: 'active' },
                { label: 'Category Schema', status: 'active' },
                { label: 'Attribute Mapping', status: 'active' },
                { label: 'Dynamic Forms', status: 'active' },
                { label: 'Validation Engine', status: 'active' },
                { label: 'JSONB Storage', status: 'active' },
                { label: 'Variant Engine', status: 'active' },
                { label: 'CSV Pipeline', status: 'active' },
                { label: 'Search Layer', status: 'active' },
              ].map((step) => (
                <div key={step.label} className="flex items-center justify-between py-1.5">
                  <span className="text-sm text-foreground">{step.label}</span>
                  <Badge variant="secondary" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-100">
                    Ready
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
