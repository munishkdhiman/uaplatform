/**
 * POST /api/admin/pull-all
 * Batch pull ALL companies from the CIN list.
 * Uses Server-Sent Events (SSE) for real-time progress streaming.
 */
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getCinList, fetchCompanyFromProbe, saveCompanyData, getCompanyFileInfo } from '@/lib/probeClient';

export async function POST() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const cinList = getCinList();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      function send(data: Record<string, unknown>) {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      }

      send({ type: 'start', total: cinList.length, message: `Starting batch pull of ${cinList.length} companies...` });

      let successCount = 0;
      let errorCount = 0;
      let skippedCount = 0;

      for (let i = 0; i < cinList.length; i++) {
        const cin = cinList[i];

        // Check if already pulled
        const existing = getCompanyFileInfo(cin);
        if (existing.exists) {
          skippedCount++;
          send({
            type: 'skip',
            index: i + 1,
            total: cinList.length,
            cin,
            message: `Skipped (already pulled)`,
          });
          continue;
        }

        // Pull from API
        send({
          type: 'pulling',
          index: i + 1,
          total: cinList.length,
          cin,
          message: `Pulling ${cin}...`,
        });

        const result = await fetchCompanyFromProbe(cin);

        if (result.success && result.data) {
          saveCompanyData(cin, result.data);
          successCount++;
          send({
            type: 'success',
            index: i + 1,
            total: cinList.length,
            cin,
            companyName: result.data.data.company.legal_name,
            message: `✅ ${result.data.data.company.legal_name}`,
          });
        } else {
          errorCount++;
          send({
            type: 'error',
            index: i + 1,
            total: cinList.length,
            cin,
            message: `❌ ${result.error ?? 'Unknown error'}`,
          });
        }

        // Rate limit: 1.5s delay between API calls
        if (i < cinList.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
      }

      send({
        type: 'complete',
        total: cinList.length,
        success: successCount,
        errors: errorCount,
        skipped: skippedCount,
        message: `Batch complete: ${successCount} pulled, ${skippedCount} skipped, ${errorCount} errors`,
      });

      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
