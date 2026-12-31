import { NextResponse } from 'next/server';
import { isGeminiConfigured } from '@/lib/gemini';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({
    status: 'ok',
    services: {
      gemini: isGeminiConfigured(),
      supabase: isSupabaseConfigured(),
    },
    timestamp: new Date().toISOString(),
  });
}
