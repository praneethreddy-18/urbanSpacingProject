import * as XLSX from 'xlsx';
import { FollowUpItem, LeadRecord, VisitorActivity } from '@/types';
import { TimeSeriesPoint } from '@/mock-data/mockAnalytics';
import { formatDateTime } from '@/utils/formatters';

export interface ExcelSheetDefinition {
  name: string;
  rows: Record<string, string | number | boolean>[];
}

function autoFitColumns(rows: Record<string, string | number | boolean>[]): XLSX.ColInfo[] {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  return keys.map((key) => {
    const maxLen = rows.reduce((max, row) => {
      const val = row[key] === undefined || row[key] === null ? '' : String(row[key]);
      return Math.max(max, val.length);
    }, key.length);
    return { wch: Math.min(Math.max(maxLen + 3, 12), 48) };
  });
}

export function exportWorkbookToExcel(filename: string, sheets: ExcelSheetDefinition[]): void {
  const wb = XLSX.utils.book_new();

  sheets.forEach((sheet) => {
    const safeName = sheet.name.slice(0, 31);
    const data = sheet.rows.length ? sheet.rows : [{ Info: 'No records available' }];
    const ws = XLSX.utils.json_to_sheet(data);
    ws['!cols'] = autoFitColumns(data);
    XLSX.utils.book_append_sheet(wb, ws, safeName);
  });

  const normalizedName = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  XLSX.writeFile(wb, normalizedName);
}

export function exportLeadsToExcel(
  leads: LeadRecord[],
  followUps: FollowUpItem[],
  filename = 'forma-interiors-leads.xlsx'
): void {
  const leadRows = leads.map((l) => ({
    'Lead ID': l.leadId,
    'Customer Name': l.fullName,
    Phone: l.phone,
    Email: l.email,
    City: l.city,
    'Property Type': l.propertyType,
    'Interested Service': l.interestedService,
    Budget: l.budget,
    'Preferred Date': l.preferredDate,
    'Preferred Time': l.preferredTime,
    'Lead Source': l.leadSource,
    Status: l.status,
    'Visitor ID': l.visitorId,
    'Session ID': l.sessionId,
    'Date Received': formatDateTime(l.dateReceived),
    'Project Description': l.projectDescription,
  }));

  const statusCounts = leads.reduce<Record<string, number>>((acc, l) => {
    acc[l.status] = (acc[l.status] || 0) + 1;
    return acc;
  }, {});

  const summaryRows = [
    ...Object.entries(statusCounts).map(([status, count]) => ({
      'Lead Status': status,
      Count: count,
      Share: leads.length ? `${((count / leads.length) * 100).toFixed(1)}%` : '0%',
    })),
    { 'Lead Status': 'Total Leads', Count: leads.length, Share: '100%' },
  ];

  const followUpRows = followUps.map((f) => ({
    'Lead ID': f.leadId,
    'Lead Name': f.leadName,
    Phone: f.phone,
    Service: f.service,
    Date: f.date,
    Time: f.time,
    'Assigned To': f.assignedTo,
    Status: f.status,
    Notes: f.notes,
  }));

  exportWorkbookToExcel(filename, [
    { name: 'Leads', rows: leadRows },
    { name: 'Status Summary', rows: summaryRows },
    { name: 'Follow-ups', rows: followUpRows },
  ]);
}

export function exportSingleLeadBriefToExcel(
  lead: LeadRecord,
  timeline: VisitorActivity[]
): void {
  const profileRows = [
    { Field: 'Lead ID', Value: lead.leadId },
    { Field: 'Full Name', Value: lead.fullName },
    { Field: 'Phone', Value: lead.phone },
    { Field: 'Email', Value: lead.email },
    { Field: 'City', Value: lead.city },
    { Field: 'Property Type', Value: lead.propertyType },
    { Field: 'Interested Service', Value: lead.interestedService },
    { Field: 'Estimated Budget', Value: lead.budget },
    { Field: 'Preferred Consultation', Value: `${lead.preferredDate} (${lead.preferredTime})` },
    { Field: 'Lead Source', Value: lead.leadSource },
    { Field: 'Status', Value: lead.status },
    { Field: 'Visitor ID', Value: lead.visitorId },
    { Field: 'Session ID', Value: lead.sessionId },
    { Field: 'Date Received', Value: formatDateTime(lead.dateReceived) },
    { Field: 'Project Description', Value: lead.projectDescription },
  ];

  const journeyRows = timeline.map((a) => ({
    Timestamp: formatDateTime(a.timestamp),
    'Event Type': a.eventType,
    Page: a.pageName,
    Path: a.pagePath,
    Activity: a.title,
    Details: a.details,
  }));

  exportWorkbookToExcel(`forma-lead-${lead.leadId}.xlsx`, [
    { name: 'Lead Brief', rows: profileRows },
    { name: 'Visitor Journey', rows: journeyRows },
  ]);
}

export function exportAnalyticsToExcel(
  preset: string,
  series: TimeSeriesPoint[],
  topPages: { path: string; title: string; views: number; avgTime: string; bounce: string }[],
  geographic: { city: string; visitors: number; share: number; leads: number }[]
): void {
  const trendRows = series.map((s) => ({
    Period: s.label,
    'Total Visitors': s.visitors,
    'Unique Visitors': s.uniqueVisitors,
    'Page Views': s.pageViews,
    'Leads Generated': s.leads,
    'WhatsApp Clicks': s.whatsappClicks,
    'Conversion Rate (%)': s.conversionRate,
  }));

  const pageRows = topPages.map((p) => ({
    'Page Title': p.title,
    'URL Path': p.path,
    'Total Views': p.views,
    'Avg Time on Page': p.avgTime,
    'Bounce Rate': p.bounce,
  }));

  const geoRows = geographic.map((g) => ({
    Region: g.city,
    Visitors: g.visitors,
    'Traffic Share (%)': g.share,
    Leads: g.leads,
  }));

  exportWorkbookToExcel(`forma-analytics-${preset}.xlsx`, [
    { name: 'Traffic Trend', rows: trendRows },
    { name: 'Top Pages', rows: pageRows },
    { name: 'Geographic Demand', rows: geoRows },
  ]);
}
