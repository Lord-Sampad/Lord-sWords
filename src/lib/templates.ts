export interface DocumentTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  badge: string;
  htmlContent: string;
}

export const DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 'blank',
    name: 'Blank Document',
    description: 'Start from a clean slate with standard Microsoft Word margins and default Calibri/Aptos typography.',
    category: 'Basic',
    badge: 'Clean',
    htmlContent: '<p>Welcome to <strong>DocuWord Pro</strong>. Begin typing your document here or paste content directly from other applications.</p>',
  },
  {
    id: 'executive_report',
    name: 'Executive Business Report',
    description: 'Corporate business proposal with executive summary, stylized KPI metrics table, recommendations, and sign-off.',
    category: 'Business',
    badge: 'Formal',
    htmlContent: `<h1>Quarterly Strategic Performance & Operations Report</h1>
<p style="color: #605E5C; font-size: 11pt;">Prepared by Executive Strategy Team · Confidential · Microsoft Word Format</p>
<hr />
<h2>1. Executive Summary</h2>
<p>Over the preceding operating quarter, our organization achieved sustained expansion across core product verticals. Total platform adoption accelerated by <strong>28.4% quarter-over-quarter</strong>, driven by streamlined user onboarding workflows and enterprise client acquisitions.</p>
<blockquote>"Operational resilience and automated document processing remain our primary drivers of customer satisfaction and margin expansion."</blockquote>

<h2>2. Key Performance Milestones</h2>
<p>The matrix below outlines benchmark metrics across operational units against target milestones:</p>

<table>
  <thead>
    <tr>
      <th>Strategic Objective</th>
      <th>Baseline Metric</th>
      <th>Target Goal</th>
      <th>Actual Result</th>
      <th>Variance</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Client Retention Rate</strong></td>
      <td>91.2%</td>
      <td>94.0%</td>
      <td>95.8%</td>
      <td><span style="color: #107C41;">+1.8%</span></td>
    </tr>
    <tr>
      <td><strong>Document Turnaround Time</strong></td>
      <td>4.2 hours</td>
      <td>2.0 hours</td>
      <td>1.4 hours</td>
      <td><span style="color: #107C41;">-30%</span></td>
    </tr>
    <tr>
      <td><strong>System Uptime (SLA)</strong></td>
      <td>99.90%</td>
      <td>99.95%</td>
      <td>99.98%</td>
      <td><span style="color: #107C41;">+0.03%</span></td>
    </tr>
    <tr>
      <td><strong>Enterprise Expansion ARR</strong></td>
      <td>$1.4M</td>
      <td>$2.0M</td>
      <td>$2.35M</td>
      <td><span style="color: #107C41;">+$350K</span></td>
    </tr>
  </tbody>
</table>

<h2>3. Key Strategic Priorities for Next Quarter</h2>
<ul>
  <li>Expand native Windows offline execution capabilities and local file sandboxing.</li>
  <li>Deploy intelligent Copilot AI drafting assistance for cross-functional reporting.</li>
  <li>Strengthen OpenXML .docx and PDF document fidelity for legal and audit compliance.</li>
</ul>

<h2>4. Management Authorization</h2>
<p>Approved and authorized for distribution on this date.</p>`,
  },
  {
    id: 'academic_paper',
    name: 'Academic Research Paper',
    description: 'Formatted academic manuscript with abstract, numbered methodology sections, findings, and citation bibliography.',
    category: 'Academic',
    badge: 'Scholarly',
    htmlContent: `<h1 style="text-align: center;">Deterministic Local Document Computation and Cross-Platform Desktop Convergence</h1>
<p style="text-align: center; color: #605E5C; font-style: italic;">Dr. A. Vance, Dept. of Applied Computer Systems, Cambridge University</p>
<hr />

<h3>Abstract</h3>
<p><em>Modern cloud-dependent word processors introduce latency, privacy concerns, and offline vulnerability in critical enterprise environments. This research investigates the implementation of a deterministic, client-side document processing suite utilizing TypeScript, WebAssembly, and Rust Tauri native bindings. We demonstrate that client-side OpenXML compilation achieves near-zero latency while maintaining strict format parity with traditional native office suites.</em></p>

<h2>1. Introduction</h2>
<p>Since the advent of digital typesetting, document preparation systems have oscillated between local desktop execution and centralized web storage. While collaborative cloud editors gained prominence, professional workflows demand robust offline execution, local file system sovereignty, and deterministic export guarantees.</p>

<h2>2. Experimental Architecture</h2>
<p>The test architecture evaluated three primary document subsystems:</p>
<ol>
  <li><strong>DOM Reconciliation Engine:</strong> Real-time synchronization of typographic style nodes and range selection boundaries.</li>
  <li><strong>OpenXML Serialization:</strong> In-memory compilation of ZIP-packaged OOXML schemas adhering to ECMA-376 standards.</li>
  <li><strong>Local Storage Integrity:</strong> Transactional state persistence via indexed client-side database tiers.</li>
</ol>

<h2>3. Comparative Performance Analysis</h2>
<table>
  <thead>
    <tr>
      <th>Evaluation Metric</th>
      <th>Cloud-Only Architecture</th>
      <th>DocuWord Native Local Engine</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Keystroke-to-Render Latency</td>
      <td>48ms - 120ms</td>
      <td><strong>4ms - 8ms</strong></td>
    </tr>
    <tr>
      <td>Offline Availability</td>
      <td>Restricted / Cached</td>
      <td><strong>100% Deterministic Offline</strong></td>
    </tr>
    <tr>
      <td>Data Confidentiality</td>
      <td>Third-Party Servers</td>
      <td><strong>Local Disk Only</strong></td>
    </tr>
  </tbody>
</table>

<h2>4. References</h2>
<p>1. ISO/IEC 29500-1:2016 - Information technology — Document description and processing languages — Office Open XML File Formats.</p>
<p>2. Berners-Lee, T. et al. Uniform Resource Identifier (URI): Generic Syntax. RFC 3986, 2005.</p>`,
  },
  {
    id: 'resume',
    name: 'Modern Executive Resume',
    description: 'Clean two-column style resume with executive summary, professional experience history, technical skills, and credentials.',
    category: 'Career',
    badge: 'Professional',
    htmlContent: `<h1>ALEXANDRA CHEN</h1>
<p style="color: #185ABD; font-weight: 600; margin-bottom: 0.25em;">Principal Software Architect & Engineering Director</p>
<p style="color: #605E5C; font-size: 10pt;">Seattle, WA · alexandra.chen@example.com · (555) 019-2834 · linkedin.com/in/alexandra-chen</p>
<hr />

<h2>Executive Profile</h2>
<p>Accomplished technology leader with 12+ years of experience spearheading mission-critical desktop suites, high-scale distributed systems, and native cross-platform applications. Proven track record scaling engineering organizations from early-stage to high-growth enterprise scale.</p>

<h2>Core Competencies</h2>
<table>
  <thead>
    <tr>
      <th>Domain</th>
      <th>Technologies & Methodologies</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Languages & Frameworks</strong></td>
      <td>TypeScript, Rust, React, C++, Node.js, Next.js, Python</td>
    </tr>
    <tr>
      <td><strong>Desktop & Systems</strong></td>
      <td>Tauri v2, Electron, Windows Win32 API, WebAssembly, OpenXML</td>
    </tr>
    <tr>
      <td><strong>Leadership</strong></td>
      <td>Engineering Management, Architectural Governance, Agile Scrum</td>
    </tr>
  </tbody>
</table>

<h2>Professional Experience</h2>
<p><strong>Lead Systems Architect</strong> | Apex Global Cloud Systems (2021 – Present)</p>
<ul>
  <li>Directed the re-architecture of the core document collaboration pipeline, reducing memory overhead by 42%.</li>
  <li>Architected native Windows client application serving over 250,000 active enterprise workstations.</li>
  <li>Mentored 18 senior and principal software engineers across 3 geographic teams.</li>
</ul>

<p><strong>Senior Software Engineer</strong> | Horizon Dynamics (2017 – 2021)</p>
<ul>
  <li>Engineered high-throughput file converters processing .docx, .pdf, and structured XML documents at scale.</li>
  <li>Pioneered offline-first state synchronization engine with zero data loss across spotty connections.</li>
</ul>

<h2>Education</h2>
<p><strong>B.S. in Computer Science & Applied Mathematics</strong>, University of Washington (Magna Cum Laude)</p>`,
  },
];
