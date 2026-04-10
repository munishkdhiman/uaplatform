// ─── Probe API TypeScript Interfaces ───────────────────────────────────────

export interface ProbeAddress {
  full_address?: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  pincode: string | number | null;
  state: string | null;
  country?: string | null;
}

export interface ProbeLEI {
  number: string | null;
  status: string | null;
  registration_date: string | null;
  last_updated_date?: string | null;
  next_renewal_date: string | null;
}

export interface ProbeCompany {
  cin: string;
  legal_name: string;
  efiling_status: string | null;
  incorporation_date: string | null;
  paid_up_capital: number | null;
  sum_of_charges: number;
  authorized_capital: number | null;
  active_compliance: string | null;
  cirp_status: string | null;
  lei: ProbeLEI;
  registered_address: ProbeAddress;
  business_address?: ProbeAddress;
  pan: string | null;
  website: string | null;
  classification: string | null;
  status: string | null;
  next_cin: string | null;
  last_agm_date: string | null;
  last_filing_date: string | null;
  email: string | null;
}

export interface ProbeDescription {
  desc_thousand_char: string | null;
  desc_hundred_char?: string | null;
  desc_five_hundred_char?: string | null;
}

export interface ProbeAISWOT {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  generatedAt?: string;
}

export interface ProbeAIAstro {
  sign: string;
  tagline: string;
  insight: string;
  generatedAt?: string;
}


export interface ProbeAssociationHistory {
  event: string | null;
  designation_after_event: string | null;
  event_date: string | null;
  filing_date: string | null;
}

export interface ProbeSignatory {
  pan: string | null;
  din: string | null;
  name: string;
  designation: string | null;
  din_status: string | null;
  gender: string | null;
  date_of_birth: string | null;
  age: number | null;
  date_of_appointment: string | null;
  date_of_appointment_for_current_designation: string | null;
  date_of_cessation: string | null;
  nationality: string | null;
  dsc_status: string | null;
  dsc_expiry_date: string | null;
  father_name: string | null;
  address: ProbeAddress;
  association_history: ProbeAssociationHistory[];
}

export interface ProbeNetworkCompany {
  cin: string;
  legal_name: string;
  company_status: string;
  incorporation_date: string | null;
  paid_up_capital: number;
  sum_of_charges: number;
  city: string | null;
  active_compliance: string | null;
  cirp_status: string | null;
  designation: string | null;
  date_of_appointment: string | null;
  date_of_appointment_for_current_designation: string | null;
  date_of_cessation: string | null;
}

export interface ProbeNetworkLLP {
  llpin: string;
  legal_name: string;
  status: string;
  incorporation_date: string | null;
  total_obligation_of_contribution: number;
  sum_of_charges: number;
  city: string | null;
  cirp_status: string | null;
  designation: string | null;
  date_of_appointment_for_current_designation: string | null;
  date_of_cessation: string | null;
}

export interface ProbeDirectorNetwork {
  name: string;
  pan: string | null;
  din: string | null;
  network: {
    companies: ProbeNetworkCompany[];
    llps: ProbeNetworkLLP[];
  };
}

export interface ProbeRatios {
  revenue_growth: number | null;
  gross_profit_margin: number | null;
  net_margin: number | null;
  ebitda_margin: number | null;
  return_on_equity: number | null;
  return_on_capital_employed: number | null;
  debt_ratio: number | null;
  debt_by_equity: number | null;
  interest_coverage_ratio: number | null;
  current_ratio: number | null;
  quick_ratio: number | null;
  inventory_by_sales_days: number | null;
  debtors_by_sales_days: number | null;
  payables_by_sales_days: number | null;
  cash_conversion_cycle: number | null;
  sales_by_net_fixed_assets: number | null;
}

export interface ProbeBSAssets {
  tangible_assets: number | null;
  intangible_assets: number | null;
  tangible_assets_capital_work_in_progress: number | null;
  intangible_assets_under_development: number | null;
  noncurrent_investments: number | null;
  deferred_tax_assets_net: number | null;
  long_term_loans_and_advances: number | null;
  other_noncurrent_assets: number | null;
  current_investments: number | null;
  inventories: number | null;
  trade_receivables: number | null;
  cash_and_bank_balances: number | null;
  short_term_loans_and_advances: number | null;
  other_current_assets: number | null;
  given_assets_total: number | null;
}

export interface ProbeBSLiabilities {
  share_capital: number | null;
  reserves_and_surplus: number | null;
  money_received_against_share_warrants: number | null;
  share_application_money_pending_allotment: number | null;
  minority_interest: number | null;
  long_term_borrowings: number | null;
  deferred_tax_liabilities_net: number | null;
  other_long_term_liabilities: number | null;
  long_term_provisions: number | null;
  short_term_borrowings: number | null;
  trade_payables: number | null;
  other_current_liabilities: number | null;
  short_term_provisions: number | null;
  given_liabilities_total: number | null;
}

export interface ProbeBSSubTotals {
  total_equity: number | null;
  total_non_current_liabilities: number | null;
  total_current_liabilities: number | null;
  net_fixed_assets: number | null;
  total_current_assets: number | null;
  capital_wip: number | null;
  total_debt: number | null;
  total_other_non_current_assets: number | null;
}

export interface ProbeBS {
  assets: ProbeBSAssets;
  liabilities: ProbeBSLiabilities;
  subTotals: ProbeBSSubTotals;
  metadata: { doc_id: string | null; xml_to_pdf_converted_doc_id: string | null };
  notes: { gross_fixed_assets: number | null; trade_receivable_exceeding_six_months: number | null };
}

export interface ProbePnLLineItems {
  net_revenue: number | null;
  total_cost_of_materials_consumed: number | null;
  total_purchases_of_stock_in_trade: number | null;
  total_changes_in_inventories_or_finished_goods: number | null;
  total_employee_benefit_expense: number | null;
  total_other_expenses: number | null;
  operating_profit: number | null;
  other_income: number | null;
  depreciation: number | null;
  profit_before_interest_and_tax: number | null;
  interest: number | null;
  profit_before_tax: number | null;
  income_tax: number | null;
  profit_after_tax: number | null;
}

export interface ProbePnL {
  lineItems: ProbePnLLineItems;
  subTotals: { total_operating_cost: number | null };
  metadata: { docId: string | null };
}

export type ProbeCashFlow = {
  cash_flows_from_used_in_operating_activities: number | null;
  cash_flows_from_used_in_investing_activities: number | null;
  cash_flows_from_used_in_financing_activities: number | null;
  incr_decr_in_cash_cash_equv: number | null;
  cash_flow_statement_at_end_of_period: number | null;
  profit_before_tax: number | null;
} | null;

export interface ProbeAuditor {
  auditor_name: string | null;
  auditor_firm_name: string | null;
  pan: string | null;
  membership_number: string | null;
  firm_registration_number: string | null;
  address: string | null;
}

export interface ProbeFinancialYear {
  year: string;
  nature: string;
  stated_on: string;
  filing_type: string | null;
  filing_standard: string | null;
  ratios: ProbeRatios;
  bs: ProbeBS;
  pnl: ProbePnL;
  cash_flow: ProbeCashFlow;
  pnl_key_schedule: {
    managerial_remuneration: number | null;
    payment_to_auditors: number | null;
    insurance_expenses: number | null;
    power_and_fuel: number | null;
  };
  auditor: ProbeAuditor | null;
  auditor_comments: {
    report_has_adverse_remarks: boolean;
    disclosures_auditor_report: string[];
    disclosures_director_report: string[];
  } | null;
  auditor_additional: unknown | null;
}

export interface ProbeShareholding {
  shareholders: 'promoter' | 'public';
  year: string;
  financial_year: string;
  category: 'equity' | 'preference';
  indian_held_no_of_shares: number;
  indian_held_percentage_of_shares: number | null;
  nri_held_no_of_shares: number;
  nri_held_percentage_of_shares: number | null;
  foreign_held_other_than_nri_no_of_shares: number;
  foreign_held_other_than_nri_percentage_of_shares: number | null;
  central_government_held_no_of_shares: number;
  central_government_held_percentage_of_shares: number | null;
  state_government_held_no_of_shares: number;
  state_government_held_percentage_of_shares: number | null;
  insurance_company_held_no_of_shares: number;
  insurance_company_held_percentage_of_shares: number | null;
  bank_held_no_of_shares: number;
  bank_held_percentage_of_shares: number | null;
  mutual_funds_held_no_of_shares: number;
  mutual_funds_held_percentage_of_shares: number | null;
  venture_capital_held_no_of_shares: number;
  venture_capital_held_percentage_of_shares: number | null;
  body_corporate_held_no_of_shares: number;
  body_corporate_held_percentage_of_shares: number | null;
  others_held_no_of_shares: number;
  others_held_percentage_of_shares: number | null;
  total_no_of_shares: number;
  total_percentage_of_shares: number | null;
}

export interface ProbeShareholdingSummary {
  year: string;
  financial_year: string;
  total_equity_shares: number;
  total_preference_shares: number;
  promoter: number | null;
  public: number | null;
  total: number | null;
}

export interface ProbeShareholderRecord {
  name: string;
  shareholding_percentage: number;
  no_of_shares: number;
}

export interface ProbeShareholdersMoreThan5 {
  company: ProbeShareholderRecord[];
  llp: ProbeShareholderRecord[];
  individual: ProbeShareholderRecord[];
  others: ProbeShareholderRecord[];
  financial_year: string;
}

export interface ProbeDirectorShareholding {
  year: string;
  financial_year: string;
  din_pan: string;
  full_name: string;
  designation: string | null;
  date_of_cessation: string | null;
  no_of_shares: number;
  percentage_holding: number;
}

export interface ProbeCharge {
  charge_id: string;
  status: string;
  date: string | null;
  amount: number | null;
  holder_name: string | null;
  property_type: string | null;
  property_particulars: string | null;
  rate_of_interest: string | null;
  terms_of_payment: string | null;
}

export interface ProbeKeyIndicators {
  revenue: string | null;
  profit: string | null;
  employee_count: string | null;
  pending_cases_filed_against_this_corporate: boolean | null;
  bureau_defaults: boolean | null;
  gst_filing_delay: string | null;
  epf_payment_delay: string | null;
}

export interface ProbeFilingDates {
  aoc_4: { financial_year: string; filing_date: string } | null;
  mgt_7: { financial_year: string; filing_date: string } | null;
}

export interface ProbeIndustrySegment {
  industry: string;
  segments: string[];
}

export interface ProbeLegalHistory {
  petitioner: string | null;
  respondent: string | null;
  court: string | null;
  date: string | null;
  case_status: string | null;
  case_number: string | null;
  case_type: string | null;
  case_category: string | null;
  severity: string | null;
}

export interface ProbeLegalCase {
  type_of_financial_dispute: string | null;
  currency: string | null;
  amount_under_default: number | null;
  verdict: string | null;
  court: string | null;
  litigant: string | null;
  case_no: string | null;
  default_date: string | null;
  date_of_judgement: string | null;
}

export interface ProbePeer {
  cin: string;
  legalName: string;
  revenue: number | null;
  city: string | null;
}

export interface ProbePeerBenchmark {
  year: string;
  no_of_peers_in_sample: number;
  revenue: number | null;
  revenue_growth: number | null;
  net_margin: number | null;
  ebitda_margin: number | null;
  return_on_equity: number | null;
  sales_by_net_fixed_assets: number | null;
  inventory_holding_period: number | null;
  debtor_days_outstanding: number | null;
  trade_payable_days: number | null;
  cash_conversion_cycle: number | null;
  debt_by_equity: number | null;
  median_revenue: number | null;
  median_revenue_growth: number | null;
  median_net_margin: number | null;
  median_ebitda_margin: number | null;
  median_return_on_equity: number | null;
  median_sales_by_net_fixed_assets: number | null;
  median_inventory_holding_period: number | null;
  median_debtor_days_outstanding: number | null;
  median_trade_payable_days: number | null;
  median_cash_conversion_cycle: number | null;
  median_debt_by_equity: number | null;
}

export interface ProbePeerComparison {
  bizIndustry: string | null;
  bizSegment: string | null;
  refYear: string | null;
  peers: ProbePeer[];
  benchMarks: ProbePeerBenchmark[];
}

export interface ProbeData {
  company: ProbeCompany;
  description: ProbeDescription;
  name_history: { name: string; date: string }[];
  authorized_signatories: ProbeSignatory[];
  director_network: ProbeDirectorNetwork[];
  contact_details: {
    email: { emailId: string; status: string | null }[];
    phone: { phoneNumber: string; status: string | null }[];
  };
  open_charges: ProbeCharge[];
  open_charges_latest_event: ProbeCharge[];
  charge_sequence: ProbeCharge[];
  financials: ProbeFinancialYear[];
  nbfc_financials: unknown[];
  financial_parameters: {
    year: string;
    nature: string;
    earning_fc: number | null;
    expenditure_fc: number | null;
    transaction_related_parties_as_18: number | null;
    employee_benefit_expense: number | null;
    number_of_employees: number | null;
    prescribed_csr_expenditure: number | null;
    total_amount_csr_spent_for_financial_year: number | null;
    gross_fixed_assets: number | null;
    trade_receivable_exceeding_six_months: number | null;
    proposed_dividend: string | null;
  }[];
  industry_segments: ProbeIndustrySegment[];
  principal_business_activities: unknown[];
  related_party_transactions: unknown[];
  establishments_registered_with_epfo: unknown[];
  shareholdings: ProbeShareholding[];
  shareholdings_more_than_five_percent: ProbeShareholdersMoreThan5[];
  shareholdings_summary: ProbeShareholdingSummary[];
  director_shareholdings: ProbeDirectorShareholding[];
  bifr_history: unknown[];
  cdr_history: unknown[];
  defaulter_list: unknown[];
  legal_history: ProbeLegalHistory[];
  credit_ratings: unknown[];
  credit_rating_rationale: unknown[];
  unaccepted_rating: unknown | null;
  holding_entities: unknown | null;
  subsidiary_entities: unknown | null;
  associate_entities: unknown | null;
  joint_ventures: unknown | null;
  securities_allotment: SecuritiesAllotment[];
  peer_comparison: ProbePeerComparison[];
  gst_details: unknown[];
  struckoff248_details: {
    struck_off_status: string | null;
    restored_status: string | null;
  };
  msme_supplier_payment_delays: unknown[];
  legal_cases_of_financial_disputes: { payable?: ProbeLegalCase[]; receivable?: ProbeLegalCase[] };
  probe_financial_score: {
    overall_financial_score: number;
    growth_score: number;
    profitability_score: number;
    liquidity_score: number;
    solvency_score: number;
    efficiency_score: number;
  }[];
  key_indicators: ProbeKeyIndicators;
  filing_dates: ProbeFilingDates;
  // AI-enriched fields (populated via admin override system)
  ai_swot?: ProbeAISWOT;
  ai_astro?: ProbeAIAstro;
  ai_news?: { title: string; link: string; publishedAt: string; sentiment: string }[];
  indicative_price?: IndicativePrice;
}

export interface SecuritiesAllotment {
  date: string | null;
  no_of_shares: number | null;
  face_value: number | null;
  price_per_share: number | null;
  nature: string | null;
  premium: number | null;
}

export type IndicativePriceSource =
  | 'admin_manual'      // admin entered in edit form
  | 'inhouse_trade'     // latest in-house trade price
  | 'gemini_scrape'     // Gemini-scraped from Unlistedzone / Planify
  | 'allotment_proxy';  // computed from securities_allotment premium

export interface IndicativePrice {
  price: number | null;
  currency: string;         // 'INR'
  source: IndicativePriceSource;
  sourceLabel: string;      // human-readable
  fetchedAt: string;
  note?: string;
}


export interface ProbeRoot {
  metadata: {
    api_version: string;
    last_updated: string;
    identifier_changed: boolean;
  };
  data: ProbeData;
}
