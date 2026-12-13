export const PROCESS_GUIDES = [
  {
    id: 'bachelor-entry',
    title: "Bachelor's Entry: Anabin, Studienkolleg & TestAS",
    badge: "Bachelor's Entry",
    summary: 'Essential roadmap for 12th-grade / undergraduate applicants (direct admission vs. 1-year Studienkolleg).',
    steps: [
      {
        heading: '1. Check Direct Entry vs. Studienkolleg (Anabin)',
        body: 'In India, a standard 12th-grade certificate alone does not grant direct Bachelor’s entry in Germany. You qualify for direct entry if you have: (a) completed 1 year of a recognized Bachelor’s degree in India in a related field, OR (b) qualified JEE Advanced. Otherwise, you apply for a 1-year Studienkolleg (T-Kurs for Engineering/CS, W-Kurs for Business, M-Kurs for Medicine).',
      },
      {
        heading: '2. Language Requirements (German vs. English)',
        body: 'Most public German Bachelor’s programs and Studienkollegs are taught in German (requiring B1/B2 for Studienkolleg, C1 / TestDaF / DSH for Bachelor’s). Around 360+ international Bachelor’s programs are taught in English (requiring IELTS 6.0–6.5+).',
      },
      {
        heading: '3. Take TestAS (Strongly Recommended)',
        body: 'TestAS is a standardized aptitude test for international Bachelor’s applicants. Many universities award bonus admission points for a strong TestAS score.',
      },
      {
        heading: '4. Apply for APS & Uni-Assist Early',
        body: 'Indian Bachelor’s & Studienkolleg applicants must obtain an APS certificate (aps-india.de) with 10th/12th marksheets and 1st-year transcripts (if applicable) before applying for the visa.',
      },
    ],
    tips: [
      'Public Studienkollegs are tuition-free (only ~€100–€350 semester fee), but you must pass an entrance exam (Aufnahmeprüfung) in German & Math.',
      'Start learning German (A1 → B2) early — it dramatically expands your Bachelor’s options in Germany.',
    ],
  },
  {
    id: 'uni-sites',
    title: 'Applying on Direct University Portals',
    badge: 'Direct Portals',
    summary: 'How to apply directly on portals like TUMonline, RWTHonline, C@MPUS (Stuttgart), KIT, and FAU campo.',
    steps: [
      {
        heading: '1. Check if VPD is Required First',
        body: 'Some direct-application universities (e.g., TUM, LMU, University of Cologne, TU Hamburg) require you to first get a VPD (Vorprüfungsdokumentation) from Uni-Assist, and then upload that VPD PDF onto their own portal.',
      },
      {
        heading: '2. Create Applicant Account (Bewerberkonto)',
        body: 'Register on the university’s campus management portal (TUMonline, RWTHonline, C@MPUS, etc.) using your exact passport name and a permanent email address.',
      },
      {
        heading: '3. Fill Academic & Curricular Analysis Forms',
        body: 'German universities often ask you to map your Bachelor courses to their ECTS credit categories (e.g., Math, Theoretical CS, Systems). Keep your Module Handbook / syllabus PDF ready.',
      },
      {
        heading: '4. Upload Merged, Legible PDFs',
        body: 'Follow exact file-naming and size limits (usually 2–5 MB per PDF). Combine multi-page transcripts into a single PDF in chronological order.',
      },
      {
        heading: '5. Submit & Track Status Changes',
        body: 'Click "Submit" (Antrag einreichen) — do not leave it as a draft! Watch your portal for status changes: "Formal requirements met" → "Academic review" → "Admission offered".',
      },
    ],
    tips: [
      'Do not wait until the final 48 hours — university portals frequently slow down on May 31 and July 15.',
      'Some universities (like KIT or Stuttgart) still ask for certified paper copies only AFTER admission or for enrollment.',
    ],
  },
  {
    id: 'uni-assist',
    title: 'Applying via Uni-Assist',
    badge: 'Uni-Assist',
    summary: 'Complete guide to using my.uni-assist.de for Standard Applications and VPD.',
    steps: [
      {
        heading: '1. Understand Standard vs. VPD',
        body: 'Standard Procedure: Uni-Assist evaluates your documents and forwards your entire application to the university (e.g., TU Berlin, TU Dresden). VPD Procedure: Uni-Assist evaluates your grades and issues a VPD certificate PDF, which you then upload to the university’s own portal.',
      },
      {
        heading: '2. Create Profile & Upload Core Documents Once',
        body: 'On my.uni-assist.de, upload your passport, 10th/12th marksheets, Bachelor transcripts, degree/provisional, grading scale, IELTS/TOEFL, and APS certificate. You only upload these once.',
      },
      {
        heading: '3. Select Winter Semester 2027/28 Courses',
        body: 'Search for each target program, answer university-specific questions (e.g., motivation questions or module descriptions), and upload program-specific SOP/CV/LORs.',
      },
      {
        heading: '4. Pay Handling Fees',
        body: 'Uni-Assist charges €75 for the first application in a semester and €30 for each additional application in the same semester. Payment is by international credit card or SEPA transfer.',
      },
      {
        heading: '5. Processing Time (4–6 Weeks)',
        body: 'Uni-Assist only starts processing AFTER both submission and payment clear. Apply at least 6 weeks before the university deadline so there is time to fix any missing-document flags.',
      },
    ],
    tips: [
      'Most universities are now "online-only" on Uni-Assist (no postal mailing required), but always check the specific university’s Uni-Assist note.',
      'Check your "Status" and "Messages" inbox on Uni-Assist weekly for any "faulty/incomplete" alerts.',
    ],
  },
  {
    id: 'aps',
    title: 'APS Certificate (Akademische Prüfstelle)',
    badge: 'APS',
    summary: 'Mandatory academic verification for applicants from India, China, and Vietnam.',
    steps: [
      {
        heading: '1. Who Needs APS?',
        body: 'Students with degrees from India, China, or Vietnam must obtain an APS certificate before applying to most German universities and before applying for a German student visa.',
      },
      {
        heading: '2. Register Online & Pay Fee',
        body: 'Create an account on your country’s official APS portal (e.g., aps-india.de), fill in your academic details, and pay the verification fee (approx. ₹18,000 in India).',
      },
      {
        heading: '3. Submit Documents & Digital Verification',
        body: 'Provide your 10th/12th certificates, Bachelor transcripts, degree/provisional, IELTS/TOEFL, passport copy, and university student portal credentials / DigiLocker access (for India) so APS can verify authenticity.',
      },
      {
        heading: '4. Receive Digital APS Certificate',
        body: 'Processing typically takes 4–8+ weeks (longer during peak March–June months). You will receive a digitally signed PDF certificate with a QR code.',
      },
    ],
    tips: [
      'Apply for APS in December 2026 – January 2027! Waiting until March can cause you to miss early university deadlines.',
      'If your 8th semester is not finished yet, you can apply for APS using your 6th or 7th semester transcripts.',
    ],
  },
  {
    id: 'visa',
    title: 'German Student Visa (National Visa Type D)',
    badge: 'Student Visa',
    summary: 'Step-by-step guide from Admission Letter to Visa Stamping.',
    steps: [
      {
        heading: '1. Gather Core Visa Documents',
        body: 'Valid passport, Admission Letter (Zulassungsbescheid), Blocked Account confirmation, Health Insurance (incoming + public TK/AOK), APS Certificate, Bachelor degree & transcripts, IELTS/TOEFL, CV, and Visa Motivation Letter.',
      },
      {
        heading: '2. Book VFS / German Embassy Appointment Early',
        body: 'Visa slots fill up fast between June and September. Book as soon as you receive your first solid admit (or join the waitlist via VFS/CSP portal depending on your jurisdiction).',
      },
      {
        heading: '3. Fill VIDEX Form & Prepare Copies',
        body: 'Complete the official VIDEX National Visa application form online, print it with barcodes, and bring 2 sets of photocopies + biometric passport photos (35x45mm, light background).',
      },
      {
        heading: '4. Biometrics & Interview',
        body: 'Attend your appointment, submit biometrics, and answer brief questions about your chosen course, university, city, and why Germany.',
      },
      {
        heading: '5. Post-Arrival in Germany',
        body: 'Your initial visa is usually valid for 3–6 months. Within 14 days of arriving in Germany, complete Anmeldung (city address registration), activate your Blocked Account & Health Insurance, and apply for your Residence Permit (Aufenthaltstitel).',
      },
    ],
    tips: [
      'Check if your country uses Germany’s Consular Services Portal (CSP) for online document pre-check before the VFS visit.',
      'Make sure your incoming travel health insurance covers the exact date you land in Germany until your semester/public insurance starts.',
    ],
  },
  {
    id: 'blocked-account',
    title: 'Blocked Account (Sperrkonto)',
    badge: 'Blocked Account',
    summary: 'Everything about the €11,904/year proof of financial resources, providers, and activation.',
    steps: [
      {
        heading: '1. What is a Blocked Account?',
        body: 'A special German bank account that proves to the German Embassy you can fund your first year of living expenses. Currently, the standard reference amount is €11,904/year (€992/month) — always double-check Auswärtiges Amt for any 2027 BAföG rate adjustment.',
      },
      {
        heading: '2. Choose a Provider',
        body: 'Popular digital providers for international students include Expatrio, Coracle, and Fintiba. They usually offer a "Value Package" bundling Blocked Account + German Public Health Insurance (TK/AOK) + free incoming travel insurance.',
      },
      {
        heading: '3. Open Online & Transfer Funds',
        body: 'Verify your passport online (takes 1–2 days), receive your German IBAN, and transfer the blocked amount + provider setup/buffer fee via international wire transfer (SWIFT) or Forex partner.',
      },
      {
        heading: '4. Download Blocking Confirmation (Sperrvermerk)',
        body: 'Once the funds arrive, you get an official Blocking Confirmation PDF within 24–48 hours. Upload/submit this for your Student Visa.',
      },
      {
        heading: '5. Activate in Germany',
        body: 'After landing in Germany and completing Anmeldung + opening a normal German current bank account (Girokonto like N26, Commerzbank, Deutsche Bank, or Sparkasse), link it to receive your €992/month payout.',
      },
    ],
    tips: [
      'If your university charges tuition (e.g., €1,500/sem in Baden-Württemberg or TUM fees), the embassy may ask for proof of first-semester tuition payment in addition to the €11,904.',
      'Never send funds from an unverified third-party without checking your provider’s KYC rules.',
    ],
  },
];
