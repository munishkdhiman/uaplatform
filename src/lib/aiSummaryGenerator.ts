/**
 * AI Summary Generator — uses Gemini to create comprehensive company reports.
 * Called from admin panel batch processing.
 */
import fs from 'fs';
import path from 'path';
import { genai, DEEP_MODEL } from './gemini';
import type { ProbeRoot } from './probeTypes';

export interface CompanyAISummary {
  headline: string;
  bulls: string[];
  bears: string[];
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  verdict: string;
  riskRating: 'LOW' | 'MEDIUM' | 'HIGH';
  sectorOutlook: string;
  ipoReadiness: string;
  generatedAt: string;
  model: string;
}

function getCompaniesDir(): string {
  return path.join(process.cwd(), 'data', 'companies');
}

/**
 * Build a detailed prompt from the Probe data for Gemini analysis.
 */
function buildAnalysisPrompt(data: ProbeRoot): string {
  const c = data.data.company;
  const ki = data.data.key_indicators ?? {};
  const desc = data.data.description?.desc_thousand_char ?? 'Not available';
  const financials = data.data.financials ?? [];

  // Latest standalone financials
  const standalone = financials
    .filter((f) => f.nature?.toUpperCase() === 'STANDALONE')
    .sort((a, b) => new Date(b.year).getTime() - new Date(a.year).getTime());

  const latestYear = standalone[0];
  const prevYear = standalone[1];

  // Extract key financial metrics
  let financialContext = 'Financial data not available.';
  if (latestYear) {
    const pnl = latestYear.pnl?.lineItems;
    const ratios = latestYear.ratios;
    financialContext = `
Latest Year: ${latestYear.year}
Revenue: ₹${((pnl?.net_revenue ?? 0) / 1e7).toFixed(2)} Cr
Operating Profit: ₹${((pnl?.operating_profit ?? 0) / 1e7).toFixed(2)} Cr
PAT: ₹${((pnl?.profit_after_tax ?? 0) / 1e7).toFixed(2)} Cr
PBT: ₹${((pnl?.profit_before_tax ?? 0) / 1e7).toFixed(2)} Cr
Revenue Growth: ${ratios?.revenue_growth?.toFixed(1) ?? 'N/A'}%
Net Margin: ${ratios?.net_margin?.toFixed(1) ?? 'N/A'}%
EBITDA Margin: ${ratios?.ebitda_margin?.toFixed(1) ?? 'N/A'}%
ROE: ${ratios?.return_on_equity?.toFixed(1) ?? 'N/A'}%
ROCE: ${ratios?.return_on_capital_employed?.toFixed(1) ?? 'N/A'}%
Debt/Equity: ${ratios?.debt_by_equity?.toFixed(2) ?? 'N/A'}
Current Ratio: ${ratios?.current_ratio?.toFixed(2) ?? 'N/A'}
Interest Coverage: ${ratios?.interest_coverage_ratio?.toFixed(2) ?? 'N/A'}`;

    if (prevYear) {
      const prevPnl = prevYear.pnl?.lineItems;
      financialContext += `
Prev Year Revenue: ₹${((prevPnl?.net_revenue ?? 0) / 1e7).toFixed(2)} Cr
Prev Year PAT: ₹${((prevPnl?.profit_after_tax ?? 0) / 1e7).toFixed(2)} Cr`;
    }
  }

  // Shareholding info
  const shSummary = data.data.shareholdings_summary;
  let shareContext = '';
  if (shSummary?.length) {
    const latest = shSummary.sort((a, b) => Number(b.year) - Number(a.year))[0];
    shareContext = `Equity Shares: ${latest.total_equity_shares?.toLocaleString()}, Promoter Holders: ${latest.promoter}, Public Holders: ${latest.public}`;
  }

  // Director count
  const activeDirectors = (data.data.authorized_signatories ?? []).filter((s) => !s.date_of_cessation);
  const independentCount = activeDirectors.filter((s) => s.designation?.toLowerCase().includes('independent')).length;

  // Probe financial score
  const scores = data.data.probe_financial_score;
  let scoreContext = '';
  if (scores?.length) {
    const s = scores[0];
    scoreContext = `Probe Score: Overall=${s.overall_financial_score}/10, Growth=${s.growth_score}, Profitability=${s.profitability_score}, Liquidity=${s.liquidity_score}, Solvency=${s.solvency_score}, Efficiency=${s.efficiency_score}`;
  }

  // Charges
  const openCharges = data.data.open_charges?.length ?? 0;
  const sumCharges = c.sum_of_charges ?? 0;

  // Auditor remarks
  let auditContext = 'No auditor data.';
  if (latestYear?.auditor_comments) {
    auditContext = `Adverse Remarks: ${latestYear.auditor_comments.report_has_adverse_remarks ? 'YES' : 'No'}`;
  }

  return `You are a senior equity research analyst specializing in Indian unlisted/pre-IPO companies.
Perform a comprehensive investment analysis of this company. Use only the data provided — do not infer fictional information.

===== COMPANY DATA =====
Company: ${c.legal_name}
CIN: ${c.cin}
Sector/Classification: ${c.classification ?? 'Private'}
Status: ${c.efiling_status ?? 'Unknown'} | Active Compliance: ${c.active_compliance ?? 'Unknown'}
Incorporated: ${c.incorporation_date}
Paid-up Capital: ₹${((c.paid_up_capital ?? 0) / 1e7).toFixed(2)} Cr
Authorized Capital: ₹${((c.authorized_capital ?? 0) / 1e7).toFixed(2)} Cr
CIRP Status: ${c.cirp_status ?? 'None'}
Open Charges: ${openCharges} | Total Exposure: ₹${(sumCharges / 1e7).toFixed(2)} Cr

===== BUSINESS DESCRIPTION =====
${desc}

===== FINANCIALS =====
${financialContext}

===== KEY INDICATORS =====
Revenue Category: ${ki.revenue ?? 'N/A'}
Profit Category: ${ki.profit ?? 'N/A'}
Employees: ${ki.employee_count ?? 'N/A'}
Bureau Defaults: ${ki.bureau_defaults === true ? 'YES' : ki.bureau_defaults === false ? 'None' : 'Unknown'}
Pending Legal Cases: ${ki.pending_cases_filed_against_this_corporate === true ? 'YES' : ki.pending_cases_filed_against_this_corporate === false ? 'None' : 'Unknown'}
GST Filing Delay: ${ki.gst_filing_delay ?? 'None'}
EPF Payment Delay: ${ki.epf_payment_delay ?? 'None'}

===== GOVERNANCE =====
Active Directors: ${activeDirectors.length} | Independent Directors: ${independentCount}
${auditContext}
${scoreContext}
${shareContext}

===== INSTRUCTIONS =====
Respond ONLY with a valid JSON object (no markdown, no code blocks, no extra text). Format:
{
  "headline": "<2-sentence executive summary of the company's investment thesis>",
  "bulls": ["<bull point 1>", "<bull point 2>", "<bull point 3>"],
  "bears": ["<bear point 1>", "<bear point 2>", "<bear point 3>"],
  "swot": {
    "strengths": ["<str 1>", "<str 2>"],
    "weaknesses": ["<wk 1>", "<wk 2>"],
    "opportunities": ["<op 1>", "<op 2>"],
    "threats": ["<th 1>", "<th 2>"]
  },
  "verdict": "<BUY / HOLD / AVOID> — <one sentence rationale>",
  "riskRating": "<LOW / MEDIUM / HIGH>",
  "sectorOutlook": "<2-sentence sector/industry outlook>",
  "ipoReadiness": "<1-2 sentences assessing IPO readiness based on size, compliance, governance>"
}`;
}

/**
 * Generate AI summary for a company using Gemini.
 * Includes retry logic for 429 rate-limit errors.
 */
export async function generateCompanySummary(
  data: ProbeRoot
): Promise<{ success: boolean; summary?: CompanyAISummary; error?: string }> {
  const MAX_RETRIES = 3;
  const prompt = buildAnalysisPrompt(data);

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await genai.models.generateContent({
        model: DEEP_MODEL,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { temperature: 0.3, maxOutputTokens: 1500 },
      });

      const raw = response.text ?? '';
      const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsed = JSON.parse(cleaned);

      const summary: CompanyAISummary = {
        headline: parsed.headline ?? '',
        bulls: parsed.bulls ?? [],
        bears: parsed.bears ?? [],
        swot: parsed.swot ?? { strengths: [], weaknesses: [], opportunities: [], threats: [] },
        verdict: parsed.verdict ?? 'HOLD',
        riskRating: parsed.riskRating ?? 'MEDIUM',
        sectorOutlook: parsed.sectorOutlook ?? '',
        ipoReadiness: parsed.ipoReadiness ?? '',
        generatedAt: new Date().toISOString(),
        model: DEEP_MODEL,
      };

      return { success: true, summary };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const errStr = JSON.stringify(err);

      // Check for 429 rate limit
      const isRateLimit = message.includes('429') || message.includes('RESOURCE_EXHAUSTED') ||
        errStr.includes('429') || errStr.includes('quota');

      if (isRateLimit && attempt < MAX_RETRIES) {
        const waitSec = 15 * (attempt + 1); // 15s, 30s, 45s
        console.log(`⏳ Rate limited, retrying in ${waitSec}s (attempt ${attempt + 1}/${MAX_RETRIES})...`);
        await new Promise((r) => setTimeout(r, waitSec * 1000));
        continue;
      }

      return { success: false, error: message };
    }
  }

  return { success: false, error: 'Max retries exceeded' };
}

/**
 * Save AI summary to data/companies/{cin}_summary.json
 */
export function saveSummary(cin: string, summary: CompanyAISummary): void {
  const dir = getCompaniesDir();
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${cin}_summary.json`), JSON.stringify(summary, null, 2), 'utf-8');
}

/**
 * Load AI summary from disk.
 */
export function loadSummary(cin: string): CompanyAISummary | null {
  const dir = getCompaniesDir();
  const filePath = path.join(dir, `${cin}_summary.json`);
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as CompanyAISummary;
  } catch {
    return null;
  }
}
