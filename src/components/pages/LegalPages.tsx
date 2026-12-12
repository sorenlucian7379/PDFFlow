import { StaticPageLayout } from './StaticPageLayout';

interface LegalPageProps {
  onBackToTool: () => void;
}

export function PrivacyPolicyPage({ onBackToTool }: LegalPageProps) {
  return (
    <StaticPageLayout
      title="Privacy Policy"
      subtitle="How FolioPDF handles document privacy, local browser storage, cookies, analytics, and third-party services."
      lastUpdated="December 2026"
      onBackToTool={onBackToTool}
    >
      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          1. 100% Client-Side File Processing (No Uploads)
        </h2>
        <p>
          FolioPDF is designed as a client-side web utility. All PDF files you select or drag into the workspace are read, rendered, reordered, rotated, split, stamped, and exported entirely inside your web browser&apos;s local memory. Your documents are <strong>never uploaded, transmitted, cached, or stored</strong> on our servers or any third-party file storage service.
        </p>
        <p>
          Once you click &ldquo;Reset&rdquo; or close your browser tab, all document bytes and rendered page thumbnails are released from browser memory.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          2. Local Browser Storage
        </h2>
        <p>
          We may store non-personal interface preferences in your browser&apos;s <span className="font-mono text-xs">localStorage</span> (such as your Light or Dark appearance theme preference) so the interface remembers your chosen display mode between visits. This data stays strictly on your device.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          3. Cookies &amp; Website Analytics
        </h2>
        <p>
          While your PDF files never leave your browser, standard web analytics tools (such as Google Analytics) may be used to understand aggregate website traffic, page views, browser compatibility, and performance metrics. These services may set cookies or collect pseudonymous usage metadata such as browser type, device category, referring page, and approximate geographic region.
        </p>
        <p>
          You can disable cookies at any time in your browser settings or use browser extensions such as the Google Analytics Opt-out Browser Add-on.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          4. Third-Party Advertising (Google AdSense)
        </h2>
        <p>
          To keep FolioPDF free and unlimited, this website may display advertisements served by third-party networks such as Google AdSense. Third-party vendors, including Google, use cookies (such as the DoubleClick cookie) to serve ads based on a user&apos;s prior visits to this website or other websites on the internet.
        </p>
        <p>
          Users may opt out of personalized advertising by visiting Google Ads Settings (<span className="font-mono text-xs">adssettings.google.com</span>) or by visiting <span className="font-mono text-xs">aboutads.info</span> to manage third-party vendor cookies. Advertising partners never receive access to the PDF files you process in the tool.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          5. Contact Information
        </h2>
        <p>
          If you have any questions about this Privacy Policy or how FolioPDF operates, please contact us at{' '}
          <a
            href="mailto:support@yourdomain.com"
            className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2"
          >
            support@yourdomain.com
          </a>
          .
        </p>
      </section>
    </StaticPageLayout>
  );
}

export function TermsPage({ onBackToTool }: LegalPageProps) {
  return (
    <StaticPageLayout
      title="Terms of Use"
      subtitle="Please review these terms governing your use of the FolioPDF browser utility."
      lastUpdated="December 2026"
      onBackToTool={onBackToTool}
    >
      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          1. Acceptance of Terms
        </h2>
        <p>
          By accessing or using FolioPDF, you agree to be bound by these Terms of Use. If you do not agree with any part of these terms, please discontinue use of the website.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          2. Acceptable Use &amp; Document Ownership
        </h2>
        <p>
          You are solely responsible for the documents you process using FolioPDF. You represent and warrant that you own or have the necessary legal permission to modify, merge, split, or redistribute any PDF files loaded into your browser session. You agree not to use this website for unlawful purposes or attempt to disrupt, reverse-engineer, or abuse site infrastructure.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          3. Intellectual Property
        </h2>
        <p>
          The FolioPDF interface, brand mark, layout, and original source code are protected by applicable copyright and intellectual property laws. You retain 100% ownership and copyright over all PDF documents you import and export through the tool.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          4. Service Availability (&ldquo;As-Is&rdquo;)
        </h2>
        <p>
          FolioPDF is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis without warranties of any kind, whether express or implied, including implied warranties of merchantability, fitness for a particular purpose, or non-infringement. Because processing relies on your local browser environment and device memory, uninterrupted availability or compatibility with every non-standard PDF file cannot be guaranteed.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          5. Limitation of Liability
        </h2>
        <p>
          To the maximum extent permitted by applicable law, FolioPDF and its maintainers shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of data, profits, or revenue arising out of your use of or inability to use this tool.
        </p>
      </section>
    </StaticPageLayout>
  );
}

export function DisclaimerPage({ onBackToTool }: LegalPageProps) {
  return (
    <StaticPageLayout
      title="Disclaimer"
      subtitle="Important information regarding general utility use, output verification, and maintaining file backups."
      lastUpdated="December 2026"
      onBackToTool={onBackToTool}
    >
      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          1. General Utility Purpose Only
        </h2>
        <p>
          FolioPDF is provided strictly for general document-organization utility purposes—such as combining PDFs, rearranging pages, rotating scans, extracting page ranges, and adding basic page-number stamps. It is not intended to replace certified archival software, e-signature compliance platforms, or legal document verification tools.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          2. Keep Backups of Original Files
        </h2>
        <p>
          Although FolioPDF works on in-memory copies and does not overwrite files on your hard drive automatically, you should always keep safe backups of important original documents before discarding source files or submitting newly generated PDFs. Always inspect your exported PDF or ZIP archive before deleting original copies or sending final files to recipients.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          3. PDF Features &amp; Digital Signatures
        </h2>
        <p>
          Modifying, merging, rotating, or stamping pages in a PDF creates a new document structure, which may invalidate existing cryptographic digital signatures, interactive XFA forms, or proprietary PDF annotations. Encrypted or password-protected PDFs cannot be modified directly unless unlocked prior to import.
        </p>
      </section>

      <section className="space-y-2.5">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          4. External Links &amp; Hosting
        </h2>
        <p>
          Any third-party references or support links are provided for convenience. We make no representations regarding the accuracy or availability of external websites.
        </p>
      </section>
    </StaticPageLayout>
  );
}
