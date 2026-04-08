import { v4 as uuid } from 'uuid';

/* ── Pre-built email templates ──────────────────────────────────── */
export const builtInTemplates = [
  {
    id: 'tpl-intro',
    name: 'Warm Introduction',
    category: 'Outreach',
    subject: 'Quick Introduction — {{Your Name}}',
    body: `Hi {{First Name}},

I hope this message finds you well. My name is {{Your Name}} and I'm reaching out because I believe there may be a strong alignment between what we're building and your investment thesis.

We're currently raising a {{Round Type}} round and I'd love the opportunity to share a brief overview of our traction and vision.

Would you have 15 minutes this week for a quick call?

Best regards,
{{Your Name}}`,
  },
  {
    id: 'tpl-follow-up',
    name: 'Follow-Up After Meeting',
    category: 'Follow-Up',
    subject: 'Great connecting — next steps',
    body: `Hi {{First Name}},

Thank you so much for taking the time to meet with me today. I really enjoyed our conversation about {{Topic}}.

As discussed, I've attached {{Attachment Description}} for your review. Please don't hesitate to reach out if you have any questions.

Looking forward to hearing your thoughts.

Warm regards,
{{Your Name}}`,
  },
  {
    id: 'tpl-update',
    name: 'Monthly Investor Update',
    category: 'Updates',
    subject: '{{Company}} — {{Month}} Investor Update',
    body: `Hi {{First Name}},

Here's our {{Month}} update:

📊 Key Metrics
• Revenue: {{Revenue}}
• MRR Growth: {{MRR Growth}}
• Burn Rate: {{Burn Rate}}
• Runway: {{Runway}}

🏆 Wins
• {{Win 1}}
• {{Win 2}}

🚧 Challenges
• {{Challenge 1}}

🎯 Goals for Next Month
• {{Goal 1}}
• {{Goal 2}}

As always, thank you for your continued support. Please let me know if you have any questions.

Best,
{{Your Name}}`,
  },
  {
    id: 'tpl-pitch',
    name: 'Pitch Deck Follow-Up',
    category: 'Outreach',
    subject: 'Pitch Deck — {{Company}}',
    body: `Hi {{First Name}},

Following up on our previous conversation, I wanted to share our pitch deck with you.

{{Company}} is {{One-Liner Description}}.

Key highlights:
• {{Highlight 1}}
• {{Highlight 2}}
• {{Highlight 3}}

I've attached our deck for your convenience. Would love to schedule a deeper dive at your earliest convenience.

Best,
{{Your Name}}`,
  },
  {
    id: 'tpl-closing',
    name: 'Closing Round Announcement',
    category: 'Updates',
    subject: '{{Company}} — Round Closing Soon',
    body: `Hi {{First Name}},

I wanted to give you a quick heads-up that we're approaching the close of our {{Round Type}} round. We've seen tremendous interest and are nearing our target of {{Target Amount}}.

If you're still considering participation, I'd love to connect this week to discuss terms and timing.

Current round status:
• Committed: {{Committed Amount}}
• Remaining: {{Remaining Amount}}
• Expected close: {{Close Date}}

Thank you for your consideration.

Best regards,
{{Your Name}}`,
  },
  {
    id: 'tpl-thankyou',
    name: 'Thank You for Investment',
    category: 'Relationship',
    subject: 'Thank you for believing in {{Company}}',
    body: `Dear {{First Name}},

I am writing to express my sincere gratitude for your investment in {{Company}}. Your support means the world to our team and validates the vision we're building toward.

We are committed to delivering exceptional returns and will keep you updated on our progress through regular investor updates.

Welcome aboard — we're thrilled to have you as a partner in this journey.

With appreciation,
{{Your Name}}`,
  },
  {
    id: 'tpl-coldoutreach',
    name: 'Cold Outreach',
    category: 'Outreach',
    subject: 'Aligned with your thesis — {{Company}}',
    body: `Hi {{First Name}},

I noticed your recent investment in {{Portfolio Company}} and believe our company, {{Company}}, would be a strong fit for your portfolio.

We're a {{Industry}} company that {{Value Proposition}}. In the last {{Time Period}}, we've achieved:
• {{Metric 1}}
• {{Metric 2}}
• {{Metric 3}}

I'd love to get 15 minutes on your calendar. Would {{Day}} work?

Best,
{{Your Name}}`,
  },
  {
    id: 'tpl-referral',
    name: 'Referral Request',
    category: 'Relationship',
    subject: 'Would you be open to an intro?',
    body: `Hi {{First Name}},

I hope you're doing well! I'm reaching out because I noticed you're connected with {{Target Contact}} at {{Target Firm}}.

We're currently raising our {{Round Type}} and I believe {{Target Firm}} would be a great fit given their focus on {{Focus Area}}.

Would you be comfortable making a warm introduction? I've drafted a short blurb below that you can forward if it's easier:

"{{Forwardable Blurb}}"

Thanks so much for considering — I really appreciate it.

Best,
{{Your Name}}`,
  },
  {
    id: 'tpl-dataroom',
    name: 'Data Room Access',
    category: 'Follow-Up',
    subject: '{{Company}} — Data Room Access',
    body: `Hi {{First Name}},

As requested, here is access to our data room:

🔗 Link: {{Data Room Link}}
🔑 Password: {{Password}}

Inside you'll find:
• Financial model & projections
• Cap table
• Legal documents
• Customer references
• Product roadmap

Please let me know if you need any additional information or have questions.

Best regards,
{{Your Name}}`,
  },
  {
    id: 'tpl-termsheet',
    name: 'Term Sheet Discussion',
    category: 'Deals',
    subject: 'Term Sheet — {{Company}}',
    body: `Hi {{First Name}},

Thank you for your continued interest in {{Company}}. I'm pleased to share the proposed terms for your review:

• Round: {{Round Type}}
• Valuation: {{Valuation}}
• Amount: {{Investment Amount}}
• Lead Investor: {{Lead Investor}}

I've attached the full term sheet for your review. Please don't hesitate to reach out with any questions or proposed changes.

I'm available for a call this week to walk through the details.

Best regards,
{{Your Name}}`,
  },
];

/* ── Seed investor: Scott Berens ────────────────────────────────── */
const scottId = uuid();

export const seedInvestors = [
  {
    id: scottId,
    firstName: 'Scott',
    lastName: 'Berens',
    email: 'scott.berens@email.com',
    phone: '(555) 421-8800',
    firm: '',
    title: '',
    customFields: {},
    notes: [
      {
        id: uuid(),
        text: 'Lender for Rain City Capital Properties renovation loan. $20,000 due June 13, 2026.',
        createdAt: new Date().toISOString(),
      },
    ],
    files: [],
    createdAt: new Date().toISOString(),
  },
];

/* ── Seed debt ──────────────────────────────────────────────────── */
export const seedDebts = [
  {
    id: uuid(),
    name: 'Renovation Loan for Rain City Capital Properties',
    amount: 20000,
    dueDate: '2026-06-13',
    owedTo: scottId,
    owedToName: 'Scott Berens',
    interestRate: 0,
    status: 'active',
    notes: '',
    createdAt: new Date().toISOString(),
  },
];

/* ── Seed tasks / follow-ups ────────────────────────────────────── */
export const seedTasks = [
  {
    id: uuid(),
    title: 'Review renovation loan terms with Scott Berens',
    description: 'Go over the $20,000 renovation loan due June 13 and confirm repayment plan.',
    dueDate: '2026-04-15',
    priority: 'high',
    completed: false,
    investorId: scottId,
    createdAt: new Date().toISOString(),
  },
  {
    id: uuid(),
    title: 'Send monthly investor update',
    description: 'Compile metrics and send the monthly update email to all active investors.',
    dueDate: '2026-04-30',
    priority: 'medium',
    completed: false,
    investorId: null,
    createdAt: new Date().toISOString(),
  },
];
