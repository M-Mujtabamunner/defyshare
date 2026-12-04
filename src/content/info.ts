// Text for /about, /privacy, /terms, /contact and /refund. Plain data so the same text is
// rendered by React and written into each page's static HTML (scripts/prerender-seo.mjs).

export type Section = { h: string; p: string[] };
export type Doc = { title: string; description: string; sections: Section[] };

export const UPDATED = 'December 4, 2026';

export const DOCS: Record<string, Doc> = {
  '/about': {
    title: 'About DefyShare',
    description: 'Who builds DefyShare, why it exists, and how it helps people move files between their own devices.',
    sections: [
      { h: 'Our mission', p: ['DefyShare exists to make moving a file from one of your devices to another as simple as dropping it on a page. No app installs, no sign-up, no cables — open DefyShare on both devices on the same network and your files appear on each.'] },
      { h: 'How it works', p: ['When you open DefyShare, your browser looks up your public IP address and joins a room for it. Devices on the same Wi-Fi or office network usually share one public IP, so they land in the same room automatically.', 'When you drop a file, your browser uploads it over HTTPS straight to temporary cloud storage (Backblaze B2) using a short-lived signed link, and the file is listed for the room through our database (Supabase). Other devices in the room download it the same way. Transfers are not peer-to-peer, so both devices need an internet connection.', 'Every file and text is deleted automatically 3 hours after it is shared. Each file can be up to 30 MB.'] },
      { h: 'Who uses it', p: ['Students sending lecture notes from phone to laptop, designers moving exports between machines, developers passing logs and snippets, families sharing holiday photos — anyone tired of emailing files to themselves.'] },
      { h: 'What it is not', p: ['DefyShare is a quick hand-off tool, not a backup or a secure vault. Files are not end-to-end encrypted, and anyone on the same network who opens DefyShare can see what is shared in that room. Do not use it for confidential, medical, financial or other sensitive data.'] },
      { h: 'Guides and help', p: ['Our guides explain how to move files between iPhone, Android, Windows, Mac and Linux, how to send large files and whole folders, what to do when a shared file does not show up, and how to share files safely. They are written and kept up to date by the people who build DefyShare. Find them all on the Guides page.'] },
      { h: 'Built by DefyScale', p: ['DefyShare is built and maintained by DefyScale. We ship improvements continuously, including folder uploads, parallel transfers, per-file progress, and installable app support for desktop and mobile.'] },
    ],
  },
  '/privacy': {
    title: 'Privacy Policy',
    description: 'How DefyShare handles your files, text and personal information, and which third parties are involved.',
    sections: [
      { h: 'Summary', p: [`Last updated: ${UPDATED}. DefyShare does not require an account. Files and text you share are stored temporarily on cloud servers so other devices on your network can download them, then deleted automatically after 3 hours. The site shows ads and uses analytics.`] },
      { h: 'Information we process', p: ['Files and text you choose to share, with their names, sizes and types.', 'Your public IP address. We use it as your room identifier, so it is stored alongside the items shared in that room. Devices with the same public IP see the same room.', 'The device name you choose, and a random device identifier kept in your browser, so others in your room can see who shared what.', 'Basic technical data such as browser type and request logs, which our hosting provider records.', 'If you sign in (optional, and only when sign-in is offered), your name and email address.'] },
      { h: 'Who can see what you share', p: ['Anything you share is listed to every device in your room — normally every device on the same network that opens DefyShare. On shared networks such as offices, schools, cafés or mobile carriers, that can include people you do not know. Files are protected in transit by HTTPS but are not end-to-end encrypted, so we and our storage provider could technically access them while they are stored.'] },
      { h: 'What the operator can see', p: ['To run the service, prevent abuse and answer support requests, the DefyShare operator has an admin view of the data described above: the files and text currently shared in each room, the history of uploads (file names, sizes, device names, emails of signed-in senders and times), sign-in accounts and subscription status. The admin view also shows an approximate location for each network (city, region, country and internet provider), estimated from its public IP address using the ip-api.com lookup service. It is never more precise than a city or region.'] },
      { h: 'Retention', p: ['Shared files and text are permanently deleted from storage 3 hours after they are shared. You can delete items earlier at any time using the delete buttons. Your browser keeps some settings and a short cache of the room list locally; clearing your browser storage removes them.'] },
      { h: 'Third-party services', p: ['Supabase — database and realtime updates for the list of shared items, room membership and device names; also sign-in when it is offered.', 'Backblaze B2 — cloud storage where shared files are kept until they are deleted.', 'Vercel — hosts the website and the small server functions that create signed upload and download links; it records standard request logs.', 'ipify (and ipapi.co as a fallback) — returns your public IP address to your browser so DefyShare can pick your room.', 'Google Analytics — measures how the site is used, using cookies.', 'Google AdSense — shows ads. Google and its partners may use cookies to serve ads based on your prior visits to this and other websites.', 'Google Fonts — delivers the fonts used on the site; your browser requests them from Google.', 'ip-api.com — used only by the admin view to estimate the city and country of a network from its public IP address.', 'Each of these providers processes data under its own privacy policy.'] },
      { h: 'Advertising and cookies', p: ['You can opt out of personalised advertising at Google Ads Settings (adssettings.google.com) or www.aboutads.info. You can also block or delete cookies in your browser settings; the file sharing itself still works without them.'] },
      { h: 'Your choices', p: ['You can delete shared items, change your device name, clear your browser storage, or contact us to ask about data associated with your email address or device.'] },
      { h: 'Contact', p: ['Questions about privacy: contact@toolsdocks.com'] },
    ],
  },
  '/terms': {
    title: 'Terms of Service',
    description: 'The rules for using DefyShare.',
    sections: [
      { h: 'Acceptance', p: [`Last updated: ${UPDATED}. By using DefyShare you agree to these terms.`] },
      { h: 'The service', p: ['DefyShare lets devices on the same network share files and text through temporary cloud storage. Each file can be up to 30 MB, and everything shared is deleted automatically after 3 hours. Features and limits may change.'] },
      { h: 'Acceptable use', p: ['Do not use DefyShare to share illegal content, malware, content that infringes others\' rights, or material that exploits or harms anyone. We may remove content and block access that violates these rules.'] },
      { h: 'Your content', p: ['You keep ownership of what you share. You are responsible for having the right to share it. Anything you share is visible to other devices in your room. Shared items are temporary and may be deleted at any time; do not use DefyShare as your only copy of important files, or for confidential or regulated data.'] },
      { h: 'Paid plans', p: ['DefyShare is free to use. Optional Plus and Pro plans raise the maximum file size and are sold as monthly subscriptions at the prices shown on the Pricing page. Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. Paddle provides all customer service inquiries and handles returns.', 'Subscriptions renew automatically each month until cancelled. You can cancel at any time from Settings → Manage billing; your plan stays active until the end of the period you paid for. Refunds are covered by our Refund Policy: a full refund of any payment within 14 days.'] },
      { h: 'No warranty', p: ['DefyShare is provided "as is" without warranties. To the extent permitted by law, we are not liable for lost data or indirect damages arising from use of the service.'] },
      { h: 'Changes', p: ['We may update these terms; continued use means you accept the updated version.'] },
    ],
  },
  '/contact': {
    title: 'Contact DefyShare',
    description: 'Get help, report a problem or send feedback to the DefyShare team.',
    sections: [
      { h: 'Email', p: ['General support and feedback: contact@toolsdocks.com. We usually reply within two business days.'] },
      { h: 'Report abuse', p: ['To report content that violates our terms, email contact@toolsdocks.com with the subject "Abuse report" and describe what you saw and when.'] },
      { h: 'Press', p: ['Media enquiries are welcome — see our press page for logos and product details.'] },
      { h: 'Billing and refunds', p: ['For questions about a paid plan, a charge or a refund, see the Refund Policy or email contact@toolsdocks.com with the email address you paid with.'] },
    ],
  },
  '/refund': {
    title: 'Refund Policy',
    description: 'How refunds and cancellations work for DefyShare Plus and Pro, and how to request one.',
    sections: [
      { h: 'Summary', p: [`Last updated: December 2, 2026. DefyShare is free to use. The optional Plus and Pro plans are monthly subscriptions. If you are not happy with a paid plan, you can get a full refund of a payment within 14 days of that payment, and you can cancel at any time.`] },
      { h: 'Who processes payments', p: ['Payments for DefyShare Plus and Pro are processed by Paddle.com, our reseller and Merchant of Record. Paddle handles checkout, invoices, sales tax and refunds, and your receipt comes from Paddle. Refunds are issued by Paddle under this policy and Paddle\'s Buyer Terms.'] },
      { h: '14-day money-back guarantee', p: ['You can request a full refund of any subscription payment within 14 days of the date you were charged, for any reason. This applies to your first payment and to each monthly renewal.', 'After 14 days, payments are generally not refundable, but if something went wrong — for example, you were charged twice, or the service did not work for you because of a problem on our side — contact us and we will look at it.'] },
      { h: 'How to request a refund', p: ['Email contact@toolsdocks.com from the email address you paid with, or reply to your Paddle receipt. Include the date of the charge and, if you have it, the order number from the receipt. You can also contact Paddle directly at paddle.net to find your purchase and ask for help.', 'Approved refunds go back to the original payment method. Depending on your bank or card provider, it usually takes 5 to 10 business days to appear.'] },
      { h: 'Cancelling a subscription', p: ['You can cancel at any time. Sign in to DefyShare, open Settings, and choose Manage billing under Plan, or use the link in your Paddle receipt email. When you cancel, you are not charged again and you keep your plan until the end of the period you already paid for. After that, your account returns to the Free plan.', 'Cancelling does not automatically refund the current period. If you want a refund as well, ask for one within 14 days of the charge as described above.'] },
      { h: 'Changing plans', p: ['If you move between Plus and Pro, Paddle adjusts the charge for the rest of the current billing period. If an upgrade or downgrade was a mistake, contact us within 14 days and we will put it right.'] },
      { h: 'Contact', p: ['Billing questions: contact@toolsdocks.com. We usually reply within two business days.'] },
    ],
  },
};

