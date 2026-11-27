/**
 * templates.ts
 * Microsoft Word-compatible functional templates with structured placeholder controls
 * and clean layout designs (sidebars, banners, tables) with functional drawing objects (shapes).
 */

import { createDrawingShapeIllustrationHtml } from './shapeLibrary';

export interface DocumentTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  badge: string;
  accentColor?: string;
  htmlContent: string;
}

export const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 'blank',
    name: 'Blank Document',
    description: 'Start from a clean slate with standard Microsoft Word margins and default Calibri typography.',
    category: 'Basic',
    badge: 'Standard',
    accentColor: '#185ABD',
    htmlContent: '<p><br/></p>',
  },
  {
    id: 'executive_proposal',
    name: 'Executive Business Proposal',
    description: 'Professional proposal featuring a Sideline side-accent cover page, project scope, deliverables table, and sign-off.',
    category: 'Business & Reports',
    badge: 'Designed Cover',
    accentColor: '#185ABD',
    htmlContent: `<div data-cover-page="true" class="docx-cover-page" style="margin-bottom: 24px; position: relative;">
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Proposal Sidebar Stripe',
  width: 28,
  height: 980,
  x: 48,
  y: 36,
  wrapMode: 'behind',
  fill: '#185ABD',
  stroke: 'none',
  isCoverPageItem: true,
})}
${createDrawingShapeIllustrationHtml({
  shapeId: 'round_rect',
  shapeName: 'Proposal Organization Badge',
  width: 150,
  height: 32,
  x: 104,
  y: 64,
  wrapMode: 'behind',
  fill: '#EFF6FF',
  stroke: '#185ABD',
  strokeWidth: 1.2,
  isCoverPageItem: true,
})}
<table style="width: 100%; border-collapse: collapse; border: none;">
  <tr>
    <td style="width: 12%; vertical-align: top; border: none; padding: 20px 8px;">
      <p style="font-size: 8.5pt; color: #FFFFFF; font-weight: bold; text-align: center; letter-spacing: 2px; margin: 40px 0 0 0;">PROPOSAL</p>
    </td>
    <td style="width: 88%; vertical-align: top; border: none; padding: 36px 30px;">
      <p style="font-size: 11pt; color: #185ABD; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; margin: 0 0 16px 0;">[COMPANY / CLIENT NAME]</p>
      <h1 style="font-size: 32pt; font-weight: 800; color: #0F172A; line-height: 1.15; margin: 0 0 12px 0;">[PROPOSAL TITLE]</h1>
      <p style="font-size: 14pt; color: #64748B; font-weight: 500; margin: 0 0 32px 0;">[Strategic Project Proposal &amp; Implementation Plan]</p>
      <table style="width: 100%; border-collapse: collapse; background-color: #F8FAFC; border-left: 4px solid #185ABD; margin: 24px 0;">
        <tr>
          <td style="padding: 16px 20px; border: none;">
            <p style="font-size: 10.5pt; color: #334155; line-height: 1.6; margin: 0;"><em>[Type a brief executive summary here. Summarize the business challenge, proposed solution, expected return on investment, and primary deliverables.]</em></p>
          </td>
        </tr>
      </table>
      <div style="margin-top: 48px; border-top: 1px solid #E2E8F0; padding-top: 20px;">
        <p style="font-size: 10pt; color: #475569; margin: 0 0 4px 0;"><strong>Prepared by:</strong> [Your Name], [Your Title]</p>
        <p style="font-size: 10pt; color: #475569; margin: 0 0 4px 0;"><strong>Date:</strong> [Date]</p>
        <p style="font-size: 10pt; color: #475569; margin: 0;"><strong>Proposal Valid Through:</strong> [Expiration Date]</p>
      </div>
    </td>
  </tr>
</table>
</div>
<hr style="page-break-after: always; border: none; border-top: 1px dashed #CBD5E1; margin: 30px 0;" data-page-break="true" />

<h2>1. Executive Summary &amp; Background</h2>
<p>[Describe the client background, current operational challenges, and strategic opportunities this proposal addresses.]</p>

<table style="width: 100%; border-collapse: collapse; margin: 18px 0; background-color: #F8FAFC; border-left: 4px solid #185ABD;">
  <tr>
    <td style="padding: 14px 18px; border: none;">
      <p style="font-size: 10.5pt; font-weight: bold; color: #185ABD; margin: 0 0 6px 0;">★ [KEY VALUE PROPOSITION / STRATEGIC HIGHLIGHT]</p>
      <p style="font-size: 9.5pt; color: #475569; line-height: 1.5; margin: 0;">[Type the primary return on investment, cost efficiency, or competitive advantage delivered by this engagement.]</p>
    </td>
  </tr>
</table>

<h2>2. Project Scope &amp; Methodology</h2>
<p>[Outline the comprehensive scope of work, project workstreams, and phased execution approach.]</p>
<ul>
  <li><strong>[Phase 1: Discovery &amp; Assessment]:</strong> [Define core requirements, stakeholder interviews, and initial architecture.]</li>
  <li><strong>[Phase 2: Development &amp; Execution]:</strong> [Implement primary deliverables, workflows, and integrations.]</li>
  <li><strong>[Phase 3: Validation &amp; Rollout]:</strong> [Quality assurance testing, staff training, and managed rollout.]</li>
</ul>

<h2>3. Deliverables &amp; Milestone Schedule</h2>
<p>[The matrix below outlines benchmark deliverables and target completion dates:]</p>
<table style="width: 100%; border-collapse: collapse; border: 1px solid #CBD5E1; margin: 16px 0;">
  <thead>
    <tr style="background-color: #185ABD; color: #FFFFFF;">
      <th style="padding: 10px 14px; text-align: left; border: 1px solid #185ABD;">Workstream / Phase</th>
      <th style="padding: 10px 14px; text-align: left; border: 1px solid #185ABD;">Key Deliverable</th>
      <th style="padding: 10px 14px; text-align: left; border: 1px solid #185ABD;">Target Completion</th>
      <th style="padding: 10px 14px; text-align: left; border: 1px solid #185ABD;">Owner</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Phase 1]</td>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Deliverable Specification Document]</td>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Lead Consultant]</td>
    </tr>
    <tr style="background-color: #F8FAFC;">
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Phase 2]</td>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Integrated Solution &amp; Workflows]</td>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Technical Lead]</td>
    </tr>
    <tr>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Phase 3]</td>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Final Acceptance &amp; Handover Package]</td>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Project Director]</td>
    </tr>
  </tbody>
</table>

<h2>4. Investment Summary</h2>
<p>[The breakdown of professional fees and resource commitments for this engagement:]</p>
<table style="width: 100%; border-collapse: collapse; border: 1px solid #CBD5E1; margin: 16px 0;">
  <thead>
    <tr style="background-color: #F1F5F9; color: #1E293B;">
      <th style="padding: 10px 14px; text-align: left; border: 1px solid #CBD5E1;">Item Description</th>
      <th style="padding: 10px 14px; text-align: center; border: 1px solid #CBD5E1;">Estimated Hours</th>
      <th style="padding: 10px 14px; text-align: right; border: 1px solid #CBD5E1;">Amount</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Professional Services &amp; Discovery]</td>
      <td style="padding: 10px 14px; text-align: center; border: 1px solid #E2E8F0;">[Hours]</td>
      <td style="padding: 10px 14px; text-align: right; border: 1px solid #E2E8F0;">[$ Amount]</td>
    </tr>
    <tr style="background-color: #F8FAFC;">
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[System Architecture &amp; Implementation]</td>
      <td style="padding: 10px 14px; text-align: center; border: 1px solid #E2E8F0;">[Hours]</td>
      <td style="padding: 10px 14px; text-align: right; border: 1px solid #E2E8F0;">[$ Amount]</td>
    </tr>
    <tr>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">[Training &amp; Change Management]</td>
      <td style="padding: 10px 14px; text-align: center; border: 1px solid #E2E8F0;">[Hours]</td>
      <td style="padding: 10px 14px; text-align: right; border: 1px solid #E2E8F0;">[$ Amount]</td>
    </tr>
    <tr style="background-color: #EFF6FF; font-weight: bold;">
      <td style="padding: 10px 14px; border: 1px solid #BFDBFE;">Total Investment</td>
      <td style="padding: 10px 14px; text-align: center; border: 1px solid #BFDBFE;">[Total Hours]</td>
      <td style="padding: 10px 14px; text-align: right; border: 1px solid #BFDBFE; color: #185ABD;">[$ Total Amount]</td>
    </tr>
  </tbody>
</table>

<h2>5. Acceptance &amp; Authorization</h2>
<p>[By signing below, the parties confirm agreement to the terms, scope, and fees outlined in this proposal:]</p>
<table style="width: 100%; border-collapse: collapse; border: none; margin-top: 32px;">
  <tr>
    <td style="width: 48%; border: none; vertical-align: top; padding-right: 16px;">
      <p style="font-size: 10pt; color: #64748B; margin: 0 0 24px 0;">ACCEPTED AND AGREED ON BEHALF OF CLIENT:</p>
      <div style="border-bottom: 1px solid #0F172A; height: 32px;"></div>
      <p style="font-size: 10pt; color: #334155; margin: 6px 0 2px 0;"><strong>Name:</strong> [Client Signatory Name]</p>
      <p style="font-size: 9.5pt; color: #64748B; margin: 0 0 2px 0;"><strong>Title:</strong> [Client Signatory Title]</p>
      <p style="font-size: 9.5pt; color: #64748B; margin: 0;"><strong>Date:</strong> [Date]</p>
    </td>
    <td style="width: 4%; border: none;"></td>
    <td style="width: 48%; border: none; vertical-align: top; padding-left: 16px;">
      <p style="font-size: 10pt; color: #64748B; margin: 0 0 24px 0;">SUBMITTED ON BEHALF OF PROVIDER:</p>
      <div style="border-bottom: 1px solid #0F172A; height: 32px;"></div>
      <p style="font-size: 10pt; color: #334155; margin: 6px 0 2px 0;"><strong>Name:</strong> [Your Name]</p>
      <p style="font-size: 9.5pt; color: #64748B; margin: 0 0 2px 0;"><strong>Title:</strong> [Your Title]</p>
      <p style="font-size: 9.5pt; color: #64748B; margin: 0;"><strong>Date:</strong> [Date]</p>
    </td>
  </tr>
</table>`,
  },
  {
    id: 'project_status',
    name: 'Project Status & Health Report',
    description: 'Banded header ribbon design with project health scorecard, milestone tracker, and risk matrix.',
    category: 'Business & Reports',
    badge: 'Executive Band',
    accentColor: '#0F766E',
    htmlContent: `<div data-cover-page="true" class="docx-cover-page" style="margin-bottom: 24px; position: relative;">
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Report Header Ribbon',
  width: 816,
  height: 120,
  x: 0,
  y: 0,
  wrapMode: 'behind',
  fill: '#0F766E',
  stroke: 'none',
  isCoverPageItem: true,
})}
${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Accent Amber Stripe',
  width: 816,
  height: 5,
  x: 0,
  y: 120,
  wrapMode: 'behind',
  fill: '#F59E0B',
  stroke: 'none',
  isCoverPageItem: true,
})}
<table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; border: none;">
  <tr>
    <td style="padding: 24px 30px; border: none;">
      <p style="font-size: 10pt; color: #99F6E4; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; margin: 0 0 6px 0;">[ORGANIZATION / PROGRAM OFFICE]</p>
      <h1 style="font-size: 28pt; font-weight: 800; color: #FFFFFF; line-height: 1.15; margin: 0;">[PROJECT NAME] — STATUS REPORT</h1>
      <p style="font-size: 12pt; color: #CCFBF1; margin: 6px 0 0 0;">Reporting Period: [Start Date] – [End Date]</p>
    </td>
  </tr>
</table>
</div>

<table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #E2E8F0;">
  <tr>
    <td style="width: 25%; padding: 12px; background-color: #F8FAFC; border: 1px solid #E2E8F0;">
      <p style="font-size: 8.5pt; color: #64748B; font-weight: bold; text-transform: uppercase; margin: 0;">PROJECT SPONSOR</p>
      <p style="font-size: 10pt; color: #0F172A; font-weight: 600; margin: 2px 0 0 0;">[Sponsor Name]</p>
    </td>
    <td style="width: 25%; padding: 12px; background-color: #F8FAFC; border: 1px solid #E2E8F0;">
      <p style="font-size: 8.5pt; color: #64748B; font-weight: bold; text-transform: uppercase; margin: 0;">PROJECT MANAGER</p>
      <p style="font-size: 10pt; color: #0F172A; font-weight: 600; margin: 2px 0 0 0;">[PM Name]</p>
    </td>
    <td style="width: 25%; padding: 12px; background-color: #F8FAFC; border: 1px solid #E2E8F0;">
      <p style="font-size: 8.5pt; color: #64748B; font-weight: bold; text-transform: uppercase; margin: 0;">TARGET LAUNCH</p>
      <p style="font-size: 10pt; color: #0F172A; font-weight: 600; margin: 2px 0 0 0;">[Target Date]</p>
    </td>
    <td style="width: 25%; padding: 12px; background-color: #ECFDF5; border: 1px solid #A7F3D0;">
      <p style="font-size: 8.5pt; color: #047857; font-weight: bold; text-transform: uppercase; margin: 0;">OVERALL HEALTH</p>
      <p style="font-size: 11pt; color: #065F46; font-weight: 800; margin: 2px 0 0 0;">● ON TRACK</p>
    </td>
  </tr>
</table>

<h2>1. Executive Summary &amp; Key Highlights</h2>
<p>[Type a 3-4 sentence overview of progress achieved during this reporting cycle, major accomplishments, and current executive focus areas.]</p>

<h2>2. Milestone Progress Tracker</h2>
<table style="width: 100%; border-collapse: collapse; border: 1px solid #CBD5E1; margin: 16px 0;">
  <thead>
    <tr style="background-color: #0F766E; color: #FFFFFF;">
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #0F766E;">Milestone Description</th>
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #0F766E;">Target Date</th>
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #0F766E;">Owner</th>
      <th style="padding: 9px 12px; text-align: center; border: 1px solid #0F766E;">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Milestone 1: Architectural Baseline Review]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Lead Architect]</td>
      <td style="padding: 9px 12px; text-align: center; border: 1px solid #E2E8F0;"><span style="color: #047857; font-weight: bold;">Completed</span></td>
    </tr>
    <tr style="background-color: #F8FAFC;">
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Milestone 2: Core Infrastructure Deployment]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[DevOps Lead]</td>
      <td style="padding: 9px 12px; text-align: center; border: 1px solid #E2E8F0;"><span style="color: #0284C7; font-weight: bold;">In Progress</span></td>
    </tr>
    <tr>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Milestone 3: End-to-End User Validation Testing]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[QA Manager]</td>
      <td style="padding: 9px 12px; text-align: center; border: 1px solid #E2E8F0;"><span style="color: #64748B; font-weight: bold;">Pending</span></td>
    </tr>
  </tbody>
</table>

<h2>3. Risk &amp; Issue Management</h2>
<table style="width: 100%; border-collapse: collapse; border: 1px solid #CBD5E1; margin: 16px 0;">
  <thead>
    <tr style="background-color: #F1F5F9; color: #0F172A;">
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #CBD5E1;">Identified Risk / Blocker</th>
      <th style="padding: 9px 12px; text-align: center; border: 1px solid #CBD5E1;">Impact</th>
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #CBD5E1;">Mitigation Strategy</th>
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #CBD5E1;">Owner</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Risk 1: Third-party API dependency latency]</td>
      <td style="padding: 9px 12px; text-align: center; border: 1px solid #E2E8F0;"><span style="color: #D97706; font-weight: bold;">Medium</span></td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Implement local caching layer and asynchronous retries]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Tech Lead]</td>
    </tr>
  </tbody>
</table>

<h2>4. Priorities for Next Cycle</h2>
<ul>
  <li>[Priority 1: Complete integration testing for primary API endpoints]</li>
  <li>[Priority 2: Finalize security audit review with compliance team]</li>
  <li>[Priority 3: Deliver sprint progress demo to steering committee]</li>
</ul>`,
  },
  {
    id: 'formal_letterhead',
    name: 'Modern Business Letterhead',
    description: 'Executive corporate letter with branded top color accent band, clean sender metadata, and structured sign-off.',
    category: 'Letters',
    badge: 'Formal',
    accentColor: '#185ABD',
    htmlContent: `${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Letterhead Accent Stripe',
  width: 672,
  height: 4,
  x: 72,
  y: 36,
  wrapMode: 'behind',
  fill: '#185ABD',
  stroke: 'none',
})}
<table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; border: none;">
  <tr>
    <td style="width: 60%; vertical-align: top; border: none;">
      <h1 style="font-size: 20pt; font-weight: 800; color: #185ABD; margin: 0 0 4px 0; letter-spacing: -0.5px;">[YOUR COMPANY NAME]</h1>
      <p style="font-size: 9.5pt; color: #64748B; font-weight: 500; margin: 0;">[Corporate Division or Subtitle]</p>
    </td>
    <td style="width: 40%; text-align: right; vertical-align: top; border: none; font-size: 9pt; color: #64748B; line-height: 1.5;">
      <p style="margin: 0;">[Street Address, Suite / Floor]</p>
      <p style="margin: 0;">[City, State, Postal Code]</p>
      <p style="margin: 0;">[contact@company.com · (555) 012-3456]</p>
      <p style="margin: 0;">[www.company.com]</p>
    </td>
  </tr>
</table>

<hr style="border: none; border-top: 2px solid #185ABD; margin: 0 0 28px 0;" />

<p style="font-size: 10.5pt; color: #334155; margin-bottom: 24px;">[Date: Month DD, YYYY]</p>

<div style="font-size: 10.5pt; color: #334155; line-height: 1.5; margin-bottom: 24px;">
  <p style="margin: 0;"><strong>[Recipient Name]</strong></p>
  <p style="margin: 0;">[Recipient Title]</p>
  <p style="margin: 0;">[Recipient Organization / Company]</p>
  <p style="margin: 0;">[Recipient Street Address]</p>
  <p style="margin: 0;">[City, State, Postal Code]</p>
</div>

<p style="font-size: 10.5pt; color: #334155; margin-bottom: 16px;"><strong>SUBJECT: [Formal Subject Line or Reference Matter]</strong></p>

<p style="font-size: 10.5pt; color: #334155; margin-bottom: 16px;">Dear [Mr./Ms./Dr. Recipient Last Name],</p>

<p style="font-size: 10.5pt; color: #334155; line-height: 1.6; margin-bottom: 14px;">[Opening Paragraph: Clearly state the primary objective of your correspondence. Reference prior discussions, contracts, or business developments that provide relevant context for this communication.]</p>

<p style="font-size: 10.5pt; color: #334155; line-height: 1.6; margin-bottom: 14px;">[Body Paragraph: Outline the specific details, terms, data, or proposed resolutions. If applicable, highlight key deliverables, project milestones, or procedural considerations.]</p>

<p style="font-size: 10.5pt; color: #334155; line-height: 1.6; margin-bottom: 24px;">[Closing Paragraph: Summarize the expected next steps, confirm deadlines, and provide your direct contact information should any inquiries arise. Thank the recipient for their collaboration.]</p>

<div style="margin-top: 32px;">
  <p style="font-size: 10.5pt; color: #334155; margin-bottom: 36px;">Sincerely,</p>
  <p style="font-size: 10.5pt; color: #0F172A; font-weight: bold; margin: 0;">[Your Full Name]</p>
  <p style="font-size: 9.5pt; color: #64748B; margin: 2px 0 0 0;">[Your Title / Executive Role]</p>
  <p style="font-size: 9.5pt; color: #64748B; margin: 2px 0 0 0;">[Your Department · Your Company Name]</p>
</div>`,
  },
  {
    id: 'executive_resume',
    name: 'Executive Chronological Resume',
    description: 'Two-column resume layout featuring a shaded left sidebar for competencies and a clean main career history column.',
    category: 'Resumes & Cover Letters',
    badge: 'Two-Column',
    accentColor: '#185ABD',
    htmlContent: `<table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: none;">
  <tr>
    <td style="border: none; padding-bottom: 12px; border-bottom: 3px solid #185ABD;">
      <h1 style="font-size: 26pt; font-weight: 800; color: #0F172A; margin: 0 0 4px 0; letter-spacing: -0.5px;">[YOUR FULL NAME]</h1>
      <p style="font-size: 13pt; color: #185ABD; font-weight: 600; margin: 0;">[Target Executive Title / Professional Domain]</p>
    </td>
  </tr>
</table>

<table style="width: 100%; border-collapse: collapse; border: none;">
  <tr>
    <!-- LEFT SIDEBAR: Contact, Skills, Education -->
    <td style="width: 32%; background-color: #F8FAFC; border-right: 2px solid #E2E8F0; vertical-align: top; padding: 20px 16px;">
      <p style="font-size: 9.5pt; font-weight: 800; color: #185ABD; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 12px 0;">CONTACT DETAILS</p>
      <p style="font-size: 9pt; color: #475569; margin: 0 0 4px 0;">📍 [City, State / Region]</p>
      <p style="font-size: 9pt; color: #475569; margin: 0 0 4px 0;">📞 [Phone Number]</p>
      <p style="font-size: 9pt; color: #475569; margin: 0 0 4px 0;">✉️ [email@example.com]</p>
      <p style="font-size: 9pt; color: #475569; margin: 0 0 18px 0;">🔗 [linkedin.com/in/profile]</p>

      <p style="font-size: 9.5pt; font-weight: 800; color: #185ABD; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 10px 0;">CORE EXPERTISE</p>
      <ul style="font-size: 9pt; color: #475569; padding-left: 16px; margin: 0 0 20px 0; line-height: 1.5;">
        <li>[Strategic Leadership]</li>
        <li>[Systems Architecture]</li>
        <li>[Cross-Functional Team Mgmt]</li>
        <li>[Budget &amp; P&amp;L Oversight]</li>
        <li>[Operational Transformation]</li>
      </ul>

      <p style="font-size: 9.5pt; font-weight: 800; color: #185ABD; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 10px 0;">EDUCATION</p>
      <p style="font-size: 9pt; font-weight: bold; color: #1E293B; margin: 0;">[Degree / Qualification]</p>
      <p style="font-size: 8.5pt; color: #64748B; margin: 0 0 2px 0;">[University / Academic Institution]</p>
      <p style="font-size: 8.5pt; color: #64748B; margin: 0 0 16px 0;">[Graduation Year · Honors]</p>

      <p style="font-size: 9.5pt; font-weight: 800; color: #185ABD; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 8px 0;">CERTIFICATIONS</p>
      <p style="font-size: 8.5pt; color: #475569; margin: 0 0 4px 0;">• [Professional Certification Name]</p>
      <p style="font-size: 8.5pt; color: #475569; margin: 0;">• [Industry Credential / License]</p>
    </td>

    <!-- MAIN COLUMN: Profile & Experience -->
    <td style="width: 68%; vertical-align: top; padding: 20px 24px;">
      <h3 style="font-size: 11pt; font-weight: 800; color: #0F172A; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #E2E8F0; padding-bottom: 4px; margin: 0 0 10px 0;">Executive Summary</h3>
      <p style="font-size: 9.5pt; color: #334155; line-height: 1.6; margin: 0 0 20px 0;">[Accomplished executive leader with [X]+ years of proven success directing large-scale initiatives, driving strategic growth, and optimizing performance. Recognized for combining domain expertise with operational discipline to consistently exceed benchmark goals.]</p>

      <h3 style="font-size: 11pt; font-weight: 800; color: #0F172A; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #E2E8F0; padding-bottom: 4px; margin: 0 0 12px 0;">Professional Experience</h3>

      <div style="margin-bottom: 16px;">
        <table style="width: 100%; border-collapse: collapse; border: none;">
          <tr>
            <td style="border: none;"><strong style="font-size: 10pt; color: #0F172A;">[Executive Job Title]</strong></td>
            <td style="border: none; text-align: right; font-size: 9pt; color: #64748B;">[Month Year – Present]</td>
          </tr>
        </table>
        <p style="font-size: 9pt; color: #185ABD; font-weight: 600; margin: 1px 0 6px 0;">[Company / Organization Name] · [Location]</p>
        <ul style="font-size: 9pt; color: #475569; padding-left: 18px; margin: 0; line-height: 1.5;">
          <li>[Spearheaded strategic initiative resulting in [X]% growth or efficiency gain across key business metrics.]</li>
          <li>[Directed cross-functional team of [X] professionals overseeing capital allocation and program delivery.]</li>
          <li>[Instituted modern operational framework reducing project turnaround time by [X]%.]</li>
        </ul>
      </div>

      <div style="margin-bottom: 16px;">
        <table style="width: 100%; border-collapse: collapse; border: none;">
          <tr>
            <td style="border: none;"><strong style="font-size: 10pt; color: #0F172A;">[Previous Senior Role]</strong></td>
            <td style="border: none; text-align: right; font-size: 9pt; color: #64748B;">[Month Year – Month Year]</td>
          </tr>
        </table>
        <p style="font-size: 9pt; color: #185ABD; font-weight: 600; margin: 1px 0 6px 0;">[Previous Organization Name] · [Location]</p>
        <ul style="font-size: 9pt; color: #475569; padding-left: 18px; margin: 0; line-height: 1.5;">
          <li>[Managed portfolio deliverables contributing directly to strategic revenue and market share targets.]</li>
          <li>[Architected process improvements adopted across multiple enterprise operational divisions.]</li>
        </ul>
      </div>
    </td>
  </tr>
</table>`,
  },
  {
    id: 'modern_cover_letter',
    name: 'Modern Matching Cover Letter',
    description: 'Coordinated cover letter formatted to match the Executive Resume with left accent bar and clear 3-paragraph structure.',
    category: 'Resumes & Cover Letters',
    badge: 'Coordinated',
    accentColor: '#185ABD',
    htmlContent: `<table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; border: none;">
  <tr>
    <td style="border: none; padding-bottom: 12px; border-bottom: 3px solid #185ABD;">
      <h1 style="font-size: 24pt; font-weight: 800; color: #0F172A; margin: 0 0 4px 0;">[YOUR FULL NAME]</h1>
      <p style="font-size: 11pt; color: #185ABD; font-weight: 600; margin: 0 0 6px 0;">[Target Professional Title / Specialty]</p>
      <p style="font-size: 9pt; color: #64748B; margin: 0;">[City, State] &nbsp;·&nbsp; [(555) 012-3456] &nbsp;·&nbsp; [email@example.com] &nbsp;·&nbsp; [linkedin.com/in/profile]</p>
    </td>
  </tr>
</table>

<p style="font-size: 10pt; color: #334155; margin-bottom: 20px;">[Date]</p>

<div style="font-size: 10pt; color: #334155; line-height: 1.5; margin-bottom: 20px;">
  <p style="margin: 0;"><strong>[Hiring Manager Name / Search Committee]</strong></p>
  <p style="margin: 0;">[Title / Role]</p>
  <p style="margin: 0;">[Target Company Name]</p>
  <p style="margin: 0;">[Company Address]</p>
</div>

<p style="font-size: 10pt; color: #185ABD; font-weight: bold; margin-bottom: 16px;">RE: APPLICATION FOR [POSITION TITLE] — [JOB REFERENCE ID]</p>

<p style="font-size: 10pt; color: #334155; margin-bottom: 14px;">Dear [Hiring Manager Name or Selection Committee],</p>

<p style="font-size: 10pt; color: #334155; line-height: 1.6; margin-bottom: 14px;">[Opening Paragraph: State the specific position you are applying for, how your background directly aligns with the company's core mission, and a high-level summary of your core qualifications.]</p>

<p style="font-size: 10pt; color: #334155; line-height: 1.6; margin-bottom: 14px;">[Body Paragraph: Detail 2-3 specific accomplishments from your recent career that demonstrate your ability to deliver measurable results. Highlight skills directly referenced in the job posting, such as leadership, technical innovation, or process optimization.]</p>

<p style="font-size: 10pt; color: #334155; line-height: 1.6; margin-bottom: 24px;">[Closing Paragraph: Express enthusiasm for the opportunity to discuss how your expertise will advance company objectives. Thank the reviewer for their consideration and indicate your availability for an interview.]</p>

<div style="margin-top: 32px;">
  <p style="font-size: 10pt; color: #334155; margin-bottom: 36px;">Sincerely,</p>
  <p style="font-size: 10pt; color: #0F172A; font-weight: bold; margin: 0;">[Your Full Name]</p>
  <p style="font-size: 9pt; color: #64748B; margin: 2px 0 0 0;">Enclosure: Resume</p>
</div>`,
  },
  {
    id: 'academic_paper',
    name: 'Academic Research Manuscript',
    description: 'Formal scholarly paper template adhering to standard APA/IEEE conventions: abstract blockquote, methodology, and citations.',
    category: 'Academic',
    badge: 'Scholarly',
    accentColor: '#4338CA',
    htmlContent: `<h1 style="text-align: center; font-size: 22pt; font-weight: 800; color: #0F172A; line-height: 1.25; margin: 0 0 12px 0;">[TITLE OF ACADEMIC RESEARCH PAPER]</h1>
<p style="text-align: center; font-size: 11pt; color: #334155; font-weight: 600; margin: 0 0 4px 0;">[Author First and Last Name]</p>
<p style="text-align: center; font-size: 10pt; color: #64748B; font-style: italic; margin: 0 0 24px 0;">[Department of Academic Field, Name of University / Institute]</p>

<hr style="border: none; border-top: 1px solid #CBD5E1; margin: 0 0 24px 0;" />

<h3 style="font-size: 11pt; font-weight: 800; color: #0F172A; text-transform: uppercase; letter-spacing: 0.5px; margin: 0 0 8px 0;">Abstract</h3>
<table style="width: 100%; border-collapse: collapse; background-color: #F8FAFC; border-left: 3px solid #4338CA; margin-bottom: 24px;">
  <tr>
    <td style="padding: 12px 18px; border: none;">
      <p style="font-size: 10pt; color: #334155; line-height: 1.6; margin: 0;"><em>[Type the abstract here. A scholarly abstract is a concise, single-paragraph summary of 150–250 words that outlines the research problem, methodology, experimental findings, and core conclusions.]</em></p>
      <p style="font-size: 9.5pt; color: #4338CA; font-weight: bold; margin: 8px 0 0 0;">Keywords: <span style="font-weight: normal; color: #475569;">[Keyword 1, Keyword 2, Keyword 3, Keyword 4, Keyword 5]</span></p>
    </td>
  </tr>
</table>

<h2>1. Introduction &amp; Problem Statement</h2>
<p>[Introduce the research domain, practical relevance, theoretical background, and specific research questions investigated in this study.]</p>

<h2>2. Literature Review</h2>
<p>[Synthesize prior literature, identify current gaps in existing scholarship, and state how this manuscript advances understanding.]</p>

<h2>3. Experimental Methodology</h2>
<p>[Provide a rigorous description of data collection procedures, mathematical models, sample sizes, and empirical controls.]</p>

<h2>4. Empirical Results &amp; Data Analysis</h2>
<p>[The table below summarizes primary quantitative findings across evaluation conditions:]</p>
<table style="width: 100%; border-collapse: collapse; border: 1px solid #CBD5E1; margin: 16px 0;">
  <thead>
    <tr style="background-color: #EEF2FF; color: #1E1B4B;">
      <th style="padding: 8px 12px; text-align: left; border: 1px solid #CBD5E1;">Experimental Variable</th>
      <th style="padding: 8px 12px; text-align: center; border: 1px solid #CBD5E1;">Control Group (N=100)</th>
      <th style="padding: 8px 12px; text-align: center; border: 1px solid #CBD5E1;">Treatment Group (N=100)</th>
      <th style="padding: 8px 12px; text-align: center; border: 1px solid #CBD5E1;">p-value</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 8px 12px; border: 1px solid #E2E8F0;">[Metric A: Response Efficiency]</td>
      <td style="padding: 8px 12px; text-align: center; border: 1px solid #E2E8F0;">[Baseline Mean]</td>
      <td style="padding: 8px 12px; text-align: center; border: 1px solid #E2E8F0;">[Observed Mean]</td>
      <td style="padding: 8px 12px; text-align: center; border: 1px solid #E2E8F0;">&lt; 0.01</td>
    </tr>
  </tbody>
</table>

<h2>5. Discussion &amp; Conclusion</h2>
<p>[Discuss practical implications, acknowledge study limitations, and suggest directions for prospective future inquiries.]</p>

<h2>References</h2>
<p style="font-size: 9.5pt; color: #475569; line-height: 1.5; margin: 0 0 6px 0;">1. [Author, A. A. (Year). Title of article. Title of Periodical, volume number(issue number), pages.]</p>
<p style="font-size: 9.5pt; color: #475569; line-height: 1.5; margin: 0 0 6px 0;">2. [Author, B. B., &amp; Author, C. C. (Year). Title of book. Publisher Name.]</p>`,
  },
  {
    id: 'meeting_minutes',
    name: 'Meeting Minutes & Action Tracker',
    description: 'Corporate meeting record template with attendee roster, discussion topics, and structured action items table.',
    category: 'Meetings & Management',
    badge: 'Admin',
    accentColor: '#D97706',
    htmlContent: `<table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; border: 1px solid #CBD5E1;">
  <tr>
    <td colspan="2" style="background-color: #D97706; padding: 14px 18px; border: none;">
      <h1 style="font-size: 20pt; font-weight: 800; color: #FFFFFF; margin: 0;">[MEETING TITLE / STEERING COMMITTEE]</h1>
      <p style="font-size: 10.5pt; color: #FEF3C7; margin: 2px 0 0 0;">Official Minutes of Meeting</p>
    </td>
  </tr>
  <tr style="background-color: #F8FAFC;">
    <td style="width: 50%; padding: 10px 14px; border: 1px solid #E2E8F0;">
      <p style="font-size: 9pt; color: #64748B; margin: 0;"><strong>Date &amp; Time:</strong> [Date, Time EST]</p>
      <p style="font-size: 9pt; color: #64748B; margin: 4px 0 0 0;"><strong>Location:</strong> [Boardroom / Video Conference URL]</p>
    </td>
    <td style="width: 50%; padding: 10px 14px; border: 1px solid #E2E8F0;">
      <p style="font-size: 9pt; color: #64748B; margin: 0;"><strong>Meeting Chair:</strong> [Chairperson Name]</p>
      <p style="font-size: 9pt; color: #64748B; margin: 4px 0 0 0;"><strong>Minute Taker:</strong> [Your Name]</p>
    </td>
  </tr>
</table>

<h2>1. Attendees &amp; Quorum</h2>
<p><strong>Present:</strong> [Name 1 (Role), Name 2 (Role), Name 3 (Role), Name 4 (Role)]</p>
<p><strong>Apologies / Absent:</strong> [Name 5 (Role)]</p>

<h2>2. Agenda Items &amp; Key Discussions</h2>
<h3>2.1 [Agenda Item 1 Title]</h3>
<p>[Summarize key discussion points, options considered, and consensus reached by the committee.]</p>
<p><strong>Decision:</strong> [Record official committee resolution or agreed position.]</p>

<h3>2.2 [Agenda Item 2 Title]</h3>
<p>[Summarize background context and review of deliverables presented.]</p>
<p><strong>Decision:</strong> [Record official decision.]</p>

<h2>3. Action Items Tracker</h2>
<table style="width: 100%; border-collapse: collapse; border: 1px solid #CBD5E1; margin: 16px 0;">
  <thead>
    <tr style="background-color: #F1F5F9; color: #0F172A;">
      <th style="padding: 9px 12px; text-align: center; border: 1px solid #CBD5E1; width: 8%;">#</th>
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #CBD5E1;">Action Required</th>
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #CBD5E1; width: 22%;">Assigned Owner</th>
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #CBD5E1; width: 18%;">Due Date</th>
      <th style="padding: 9px 12px; text-align: center; border: 1px solid #CBD5E1; width: 14%;">Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 9px 12px; text-align: center; border: 1px solid #E2E8F0;">1</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Action item description]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Owner Name]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 9px 12px; text-align: center; border: 1px solid #E2E8F0;"><span style="color: #0284C7; font-weight: bold;">In Progress</span></td>
    </tr>
    <tr style="background-color: #F8FAFC;">
      <td style="padding: 9px 12px; text-align: center; border: 1px solid #E2E8F0;">2</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Action item description]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Owner Name]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 9px 12px; text-align: center; border: 1px solid #E2E8F0;"><span style="color: #64748B; font-weight: bold;">Open</span></td>
    </tr>
  </tbody>
</table>

<h2>4. Next Meeting</h2>
<p>The next meeting is scheduled for <strong>[Date, Time]</strong> at <strong>[Location]</strong>.</p>`,
  },
  {
    id: 'commercial_invoice',
    name: 'Commercial Sales Invoice',
    description: 'Itemized billing statement with company branding, tax breakdown, and client address blocks.',
    category: 'Invoices & Billing',
    badge: 'Finance',
    accentColor: '#166534',
    htmlContent: `${createDrawingShapeIllustrationHtml({
  shapeId: 'rect',
  shapeName: 'Invoice Header Ribbon',
  width: 672,
  height: 6,
  x: 72,
  y: 36,
  wrapMode: 'behind',
  fill: '#166534',
  stroke: 'none',
})}
<table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; border: none;">
  <tr>
    <td style="width: 60%; vertical-align: top; border: none;">
      <h1 style="font-size: 22pt; font-weight: 800; color: #166534; margin: 0 0 4px 0;">[YOUR COMPANY NAME]</h1>
      <p style="font-size: 9.5pt; color: #64748B; margin: 0;">[Tax ID / Business Registration: #00-0000000]</p>
      <p style="font-size: 9pt; color: #64748B; margin: 0;">[Billing Street Address, City, State ZIP]</p>
      <p style="font-size: 9pt; color: #64748B; margin: 0;">[billing@company.com · (555) 019-2834]</p>
    </td>
    <td style="width: 40%; text-align: right; vertical-align: top; border: none;">
      <span style="font-size: 24pt; font-weight: 800; color: #0F172A; display: block; letter-spacing: -0.5px;">INVOICE</span>
      <p style="font-size: 10pt; color: #475569; margin: 4px 0 0 0;"><strong>Invoice #:</strong> [INV-2026-001]</p>
      <p style="font-size: 10pt; color: #475569; margin: 2px 0 0 0;"><strong>Date:</strong> [Issue Date]</p>
      <p style="font-size: 10pt; color: #B91C1C; font-weight: bold; margin: 2px 0 0 0;"><strong>Due Date:</strong> [Payment Due Date]</p>
    </td>
  </tr>
</table>

<table style="width: 100%; border-collapse: collapse; margin-bottom: 28px; border: 1px solid #E2E8F0; background-color: #F8FAFC;">
  <tr>
    <td style="width: 50%; padding: 14px 18px; border-right: 1px solid #E2E8F0; vertical-align: top;">
      <p style="font-size: 9pt; font-weight: bold; color: #166534; text-transform: uppercase; margin: 0 0 6px 0;">BILLED TO (CLIENT):</p>
      <p style="font-size: 10pt; font-weight: bold; color: #0F172A; margin: 0;">[Client Company Name]</p>
      <p style="font-size: 9.5pt; color: #475569; margin: 2px 0 0 0;">Attn: [Client Contact Name]</p>
      <p style="font-size: 9.5pt; color: #475569; margin: 2px 0 0 0;">[Client Billing Address]</p>
      <p style="font-size: 9.5pt; color: #475569; margin: 2px 0 0 0;">[client@email.com]</p>
    </td>
    <td style="width: 50%; padding: 14px 18px; vertical-align: top;">
      <p style="font-size: 9pt; font-weight: bold; color: #166534; text-transform: uppercase; margin: 0 0 6px 0;">PAYMENT TERMS:</p>
      <p style="font-size: 9.5pt; color: #475569; margin: 0;"><strong>Payment Terms:</strong> [Net 30 Days]</p>
      <p style="font-size: 9.5pt; color: #475569; margin: 2px 0 0 0;"><strong>Purchase Order #:</strong> [PO-10928]</p>
      <p style="font-size: 9.5pt; color: #475569; margin: 2px 0 0 0;"><strong>Currency:</strong> [USD ($)]</p>
    </td>
  </tr>
</table>

<table style="width: 100%; border-collapse: collapse; border: 1px solid #CBD5E1; margin-bottom: 24px;">
  <thead>
    <tr style="background-color: #166534; color: #FFFFFF;">
      <th style="padding: 10px 14px; text-align: left; border: 1px solid #166534;">Item Description</th>
      <th style="padding: 10px 14px; text-align: center; border: 1px solid #166534; width: 14%;">Qty / Hrs</th>
      <th style="padding: 10px 14px; text-align: right; border: 1px solid #166534; width: 18%;">Unit Rate</th>
      <th style="padding: 10px 14px; text-align: right; border: 1px solid #166534; width: 18%;">Amount</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">
        <strong>[Service / Product Line Item 1]</strong><br>
        <span style="font-size: 8.5pt; color: #64748B;">[Detailed description of deliverables completed]</span>
      </td>
      <td style="padding: 10px 14px; text-align: center; border: 1px solid #E2E8F0;">[Qty]</td>
      <td style="padding: 10px 14px; text-align: right; border: 1px solid #E2E8F0;">[$ 0.00]</td>
      <td style="padding: 10px 14px; text-align: right; border: 1px solid #E2E8F0;">[$ 0.00]</td>
    </tr>
    <tr style="background-color: #F8FAFC;">
      <td style="padding: 10px 14px; border: 1px solid #E2E8F0;">
        <strong>[Service / Product Line Item 2]</strong><br>
        <span style="font-size: 8.5pt; color: #64748B;">[Detailed description of deliverables completed]</span>
      </td>
      <td style="padding: 10px 14px; text-align: center; border: 1px solid #E2E8F0;">[Qty]</td>
      <td style="padding: 10px 14px; text-align: right; border: 1px solid #E2E8F0;">[$ 0.00]</td>
      <td style="padding: 10px 14px; text-align: right; border: 1px solid #E2E8F0;">[$ 0.00]</td>
    </tr>
  </tbody>
</table>

<table style="width: 100%; border-collapse: collapse; border: none; margin-bottom: 30px;">
  <tr>
    <td style="width: 55%; vertical-align: top; border: none;">
      <p style="font-size: 9.5pt; font-weight: bold; color: #166534; margin: 0 0 4px 0;">PAYMENT INSTRUCTIONS:</p>
      <p style="font-size: 9pt; color: #475569; margin: 0;">Bank: [Bank Name] · Routing #: [000000000]</p>
      <p style="font-size: 9pt; color: #475569; margin: 2px 0 0 0;">Account Name: [Company Name] · Account #: [0000-0000-0000]</p>
      <p style="font-size: 9pt; color: #475569; margin: 2px 0 0 0;">SWIFT / BIC: [BANKUS33XXX]</p>
    </td>
    <td style="width: 45%; vertical-align: top; border: none;">
      <table style="width: 100%; border-collapse: collapse; border: 1px solid #E2E8F0;">
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; color: #64748B;">Subtotal:</td>
          <td style="padding: 8px 12px; text-align: right; border: 1px solid #E2E8F0; font-weight: 600;">[$ 0.00]</td>
        </tr>
        <tr>
          <td style="padding: 8px 12px; border: 1px solid #E2E8F0; color: #64748B;">Tax / VAT ([X]%):</td>
          <td style="padding: 8px 12px; text-align: right; border: 1px solid #E2E8F0;">[$ 0.00]</td>
        </tr>
        <tr style="background-color: #DCFCE7; font-weight: bold;">
          <td style="padding: 10px 12px; border: 1px solid #86EFAC; color: #166534;">TOTAL DUE:</td>
          <td style="padding: 10px 12px; text-align: right; border: 1px solid #86EFAC; color: #166534; font-size: 13pt;">[$ 0.00]</td>
        </tr>
      </table>
    </td>
  </tr>
</table>`,
  },
  {
    id: 'sop_policy',
    name: 'Standard Operating Procedure (SOP)',
    description: 'Structured corporate policy and compliance procedure template with revision history and audit sign-off.',
    category: 'Business & Reports',
    badge: 'Compliance',
    accentColor: '#1E293B',
    htmlContent: `<table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; border: 2px solid #0F172A;">
  <tr style="background-color: #0F172A; color: #FFFFFF;">
    <td colspan="2" style="padding: 14px 18px; border: none;">
      <p style="font-size: 9.5pt; color: #94A3B8; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 2px 0;">STANDARD OPERATING PROCEDURE</p>
      <h1 style="font-size: 18pt; font-weight: 800; color: #FFFFFF; margin: 0;">[SOP TITLE: OPERATION &amp; WORKFLOW PROTOCOL]</h1>
    </td>
  </tr>
  <tr style="background-color: #F8FAFC; font-size: 9pt; color: #334155;">
    <td style="width: 50%; padding: 8px 14px; border: 1px solid #CBD5E1;">
      <strong>SOP Number:</strong> [SOP-DEPT-001]<br>
      <strong>Effective Date:</strong> [Date]<br>
      <strong>Review Cycle:</strong> [Annual / Bi-annual]
    </td>
    <td style="width: 50%; padding: 8px 14px; border: 1px solid #CBD5E1;">
      <strong>Version:</strong> [1.0 (Final)]<br>
      <strong>Department:</strong> [Operating Unit]<br>
      <strong>Approved By:</strong> [Executive Officer]
    </td>
  </tr>
</table>

<h2>1. Purpose &amp; Objective</h2>
<p>[State the precise operational purpose of this Standard Operating Procedure, the standards it fulfills, and the desired compliance outcomes.]</p>

<h2>2. Scope &amp; Applicability</h2>
<p>[Identify the personnel, systems, workflows, and organizational entities to which this procedure applies.]</p>

<h2>3. Roles &amp; Responsibilities</h2>
<ul>
  <li><strong>[Role 1 / Supervisor]:</strong> [Oversees daily workflow compliance, logs exceptions, and approves deviations.]</li>
  <li><strong>[Role 2 / Operator]:</strong> [Executes required procedural tasks in strict accordance with documented guidelines.]</li>
  <li><strong>[Role 3 / Quality Lead]:</strong> [Conducts periodic audits and maintains audit-ready traceability records.]</li>
</ul>

<h2>4. Step-by-Step Operating Procedures</h2>
<ol>
  <li><strong>[Step 1: Preparation &amp; Intake]:</strong> [Verify input requirements, system status, and prerequisite authorizations.]</li>
  <li><strong>[Step 2: Core Processing]:</strong> [Perform standard operations following the verified checklist.]</li>
  <li><strong>[Step 3: Verification &amp; Logging]:</strong> [Execute quality control checkpoints and record entries in the audit database.]</li>
</ol>

<h2>5. Document Revision History</h2>
<table style="width: 100%; border-collapse: collapse; border: 1px solid #CBD5E1; margin: 16px 0;">
  <thead>
    <tr style="background-color: #F1F5F9; color: #0F172A;">
      <th style="padding: 8px 12px; text-align: center; border: 1px solid #CBD5E1; width: 15%;">Version</th>
      <th style="padding: 8px 12px; text-align: left; border: 1px solid #CBD5E1; width: 20%;">Date</th>
      <th style="padding: 8px 12px; text-align: left; border: 1px solid #CBD5E1;">Summary of Changes</th>
      <th style="padding: 8px 12px; text-align: left; border: 1px solid #CBD5E1; width: 22%;">Approved By</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 8px 12px; text-align: center; border: 1px solid #E2E8F0;">1.0</td>
      <td style="padding: 8px 12px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 8px 12px; border: 1px solid #E2E8F0;">[Initial publication]</td>
      <td style="padding: 8px 12px; border: 1px solid #E2E8F0;">[Director Name]</td>
    </tr>
  </tbody>
</table>`,
  },
  {
    id: 'certificate_award',
    name: 'Certificate of Achievement',
    description: 'Formal commendation certificate with classic double-line border, title ribbon, and dual sign-off lines.',
    category: 'Certificates',
    badge: 'Formal Border',
    accentColor: '#185ABD',
    htmlContent: `<div data-cover-page="true" class="docx-cover-page" style="margin: 20px 0; padding: 20px;">
<table style="width: 100%; border: 4px double #185ABD; border-collapse: collapse; background-color: #FFFFFF;">
  <tr>
    <td style="padding: 50px 36px; text-align: center; border: none;">
      <p style="font-size: 11pt; color: #185ABD; font-weight: bold; text-transform: uppercase; letter-spacing: 3px; margin: 0 0 16px 0;">[ISSUING INSTITUTION / ORGANIZATION]</p>
      <h1 style="font-size: 32pt; font-weight: 800; color: #0F172A; letter-spacing: 1px; margin: 0 0 12px 0;">CERTIFICATE OF ACHIEVEMENT</h1>
      <p style="font-size: 13pt; color: #64748B; font-style: italic; margin: 0 0 32px 0;">This distinguished honor is proudly conferred upon</p>
      
      <div style="border-bottom: 2px solid #185ABD; max-width: 500px; margin: 0 auto 16px auto; padding-bottom: 8px;">
        <p style="font-size: 26pt; font-weight: 800; color: #185ABD; margin: 0;">[RECIPIENT FULL NAME]</p>
      </div>

      <p style="font-size: 11pt; color: #334155; line-height: 1.7; max-width: 540px; margin: 0 auto 36px auto;">
        in recognition of exceptional leadership, exemplary commitment, and invaluable contributions to <strong>[Project / Department / Organization]</strong>.
      </p>

      <table style="width: 100%; max-width: 500px; margin: 40px auto 0 auto; border-collapse: collapse; border: none;">
        <tr>
          <td style="width: 45%; text-align: center; border: none;">
            <div style="border-bottom: 1px solid #64748B; height: 32px; margin-bottom: 6px;"></div>
            <p style="font-size: 9.5pt; font-weight: bold; color: #0F172A; margin: 0;">[Authorized Signatory]</p>
            <p style="font-size: 8.5pt; color: #64748B; margin: 0;">[Executive Director]</p>
          </td>
          <td style="width: 10%; border: none;"></td>
          <td style="width: 45%; text-align: center; border: none;">
            <div style="border-bottom: 1px solid #64748B; height: 32px; margin-bottom: 6px;"></div>
            <p style="font-size: 9.5pt; font-weight: bold; color: #0F172A; margin: 0;">[Date]</p>
            <p style="font-size: 8.5pt; color: #64748B; margin: 0;">[Date of Issuance]</p>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</div>`,
  },
  {
    id: 'creative_brief',
    name: 'Creative Campaign Brief',
    description: 'Modern marketing strategy brief with geometric header accents, audience persona panel, and deliverable checklist.',
    category: 'Creative & Marketing',
    badge: 'Modern Geometry',
    accentColor: '#7C3AED',
    htmlContent: `<table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; border: none;">
  <tr>
    <td style="background-color: #7C3AED; padding: 28px 32px; border: none; border-bottom: 4px solid #F59E0B;">
      <p style="font-size: 10pt; color: #DDD6FE; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; margin: 0 0 6px 0;">[MARKETING &amp; CREATIVE STRATEGY]</p>
      <h1 style="font-size: 28pt; font-weight: 800; color: #FFFFFF; line-height: 1.15; margin: 0;">[CAMPAIGN NAME] — CREATIVE BRIEF</h1>
      <p style="font-size: 12pt; color: #EDE9FE; margin: 6px 0 0 0;">Launch Window: [Q3 / Target Month] · Project Lead: [Name]</p>
    </td>
  </tr>
</table>

<h2>1. Campaign Overview &amp; Objective</h2>
<p>[Define the primary business objective for this creative campaign: brand awareness, user acquisition, product launch, or market repositioning.]</p>

<h2>2. Target Audience &amp; Core Persona</h2>
<table style="width: 100%; border-collapse: collapse; background-color: #FAF5FF; border-left: 4px solid #7C3AED; margin: 16px 0;">
  <tr>
    <td style="padding: 14px 18px; border: none;">
      <p style="font-size: 10.5pt; font-weight: bold; color: #7C3AED; margin: 0 0 4px 0;">👤 [PRIMARY AUDIENCE PERSONA]</p>
      <p style="font-size: 9.5pt; color: #4B5563; line-height: 1.6; margin: 0;"><strong>Demographics:</strong> [Age, Role, Geography]<br><strong>Core Pain Point:</strong> [What key frustration or friction does this campaign resolve?]<br><strong>Desired Action:</strong> [What specific action should the user take upon engaging with this creative?]</p>
    </td>
  </tr>
</table>

<h2>3. Key Message &amp; Tone of Voice</h2>
<p><strong>Primary Message:</strong> [Type the single most important value statement the audience must remember.]</p>
<p><strong>Brand Tone:</strong> [Innovative, Confident, Welcoming, Professional, Bold]</p>

<h2>4. Creative Deliverables &amp; Asset Specs</h2>
<table style="width: 100%; border-collapse: collapse; border: 1px solid #CBD5E1; margin: 16px 0;">
  <thead>
    <tr style="background-color: #7C3AED; color: #FFFFFF;">
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #7C3AED;">Channel / Placement</th>
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #7C3AED;">Deliverable Spec</th>
      <th style="padding: 9px 12px; text-align: left; border: 1px solid #7C3AED;">Due Date</th>
      <th style="padding: 9px 12px; text-align: center; border: 1px solid #7C3AED;">Review Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Digital Ads &amp; Banners]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[1080x1080 static + video cutdown]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 9px 12px; text-align: center; border: 1px solid #E2E8F0;"><span style="color: #7C3AED; font-weight: bold;">In Progress</span></td>
    </tr>
    <tr style="background-color: #F8FAFC;">
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Landing Page Experience]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Hero copy + responsive wireframe]</td>
      <td style="padding: 9px 12px; border: 1px solid #E2E8F0;">[Date]</td>
      <td style="padding: 9px 12px; text-align: center; border: 1px solid #E2E8F0;"><span style="color: #64748B; font-weight: bold;">Drafting</span></td>
    </tr>
  </tbody>
</table>`,
  },
];
