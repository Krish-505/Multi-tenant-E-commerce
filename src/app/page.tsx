import Link from 'next/link';
import { ArrowRight, Zap, Database, Shield, GitMerge } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 flex flex-col">
      {/* Nav */}
      <nav className="border-b border-white/10 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-indigo-500 flex items-center justify-center">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span className="text-white font-bold text-lg">CatalogOS</span>
        </div>
        <Link href="/admin">
          <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 bg-transparent gap-2">
            Open Admin <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300 mb-8">
          <Zap className="h-3 w-3" />
          Enterprise Multi-Tenant Commerce Engine
        </div>

        <h1 className="text-5xl font-bold tracking-tight text-white max-w-3xl leading-tight md:text-6xl">
          Schema-Driven{' '}
          <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
            Catalog Platform
          </span>
        </h1>

        <p className="mt-6 text-lg text-slate-400 max-w-2xl leading-relaxed">
          A production-grade, dynamic commerce foundation. One products table.
          Infinite product types. Zero schema migrations.
        </p>

        <div className="mt-10 flex items-center gap-4">
          <Link href="/admin">
            <Button size="lg" className="gap-2 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 px-8">
              Open Admin Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="mt-20 grid grid-cols-2 gap-5 text-left max-w-2xl w-full md:grid-cols-4">
          {[
            { icon: Database, label: 'JSONB Storage', desc: 'Dynamic attributes per category' },
            { icon: Shield, label: 'Strict Validation', desc: 'Zod schemas from DB at runtime' },
            { icon: GitMerge, label: 'Variant Engine', desc: 'Variantable attributes only' },
            { icon: Zap, label: 'BullMQ Imports', desc: 'Background CSV processing' },
          ].map((f) => (
            <div key={f.label} className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <f.icon className="h-5 w-5 text-indigo-400 mb-3" />
              <p className="text-sm font-semibold text-white">{f.label}</p>
              <p className="text-xs text-slate-500 mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
