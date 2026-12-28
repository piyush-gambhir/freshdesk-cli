export const site = {
  name: 'Freshdesk CLI',
  binary: 'freshdesk',
  logo: 'freshdesk',
  repo: 'piyush-gambhir/freshdesk-cli',
  tagline: 'Give your agent Freshdesk',
  description:
    'An independent, unofficial command-line interface for Freshdesk. Work with tickets, customer records, knowledge bases, and account administration using structured output and explicit write controls.',
  accent: 'oklch(0.82 0.18 116)',
  accentHex: '#bfd122',
  /** The one bright colour that plays against the accent. It must carry dark text. */
  highlight: 'oklch(0.83 0.12 350)',
  installCommand:
    'curl -fsSL https://raw.githubusercontent.com/piyush-gambhir/freshdesk-cli/main/install.sh | sh',
  /** Page, link preview and post descriptions for the home page. */
  metadata: {
    description:
      'Independent, unofficial Freshdesk CLI for tickets, contacts, companies, knowledge bases, and account administration, with JSON output, read-only mode, and reviewed writes.',
    openGraph:
      'Independent, unofficial Freshdesk CLI for tickets, customer records, knowledge bases, and administration, with JSON output, read-only mode, and request previews.',
    twitter:
      'Independent, unofficial Freshdesk CLI for tickets, customer records, knowledge bases, and administration, with JSON output, read-only mode, and request previews.',
  },
  /** The first paragraph of llms.txt. */
  llmsIntro:
    'Freshdesk CLI (binary: freshdesk) is an independent, unofficial command-line interface for the Freshdesk REST API. Named commands cover 266 documented API operation variants across tickets, conversations, contacts, companies, knowledge bases, forums, and administration. Agents should use --read-only --no-input -o json for reads, discover capabilities with freshdesk commands -o json, preview writes with --dry-run, and execute only authorized changes with --expect-plan HASH --yes. The approved live write test covered one marked ticket; other writes remain fixture-tested. It is not affiliated with Freshworks.',
};
