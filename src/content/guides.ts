// Help guides shown at /guides. Plain data so the same text is rendered by React
// and written into each page's static HTML at build time (scripts/prerender-seo.mjs).
// Inline markup: **bold** and [label](/path). Strings in `blocks` are paragraphs.

export type Block = string | { ul: string[] } | { ol: string[] } | { tip: string };

export interface GuideSection {
  h: string;
  blocks: Block[];
}

export interface Guide {
  slug: string;
  title: string;
  /** Meta description (≤ 158 chars). */
  description: string;
  published: string; // YYYY-MM-DD
  updated: string; // YYYY-MM-DD
  readMinutes: number;
  intro: string;
  sections: GuideSection[];
}

export const GUIDES: Guide[] = [
  {
    slug: 'transfer-files-iphone-to-windows-pc',
    title: 'How to Transfer Files from an iPhone to a Windows PC Without a Cable',
    description: 'Four reliable ways to move photos, videos and documents from an iPhone to a Windows PC over Wi-Fi, plus how to avoid the HEIC photo problem.',
    published: '2026-10-23',
    updated: '2026-10-23',
    readMinutes: 6,
    intro:
      'Apple makes it easy to move files between Apple devices with AirDrop, but AirDrop does not work with Windows. If you have an iPhone and a Windows laptop or desktop, you need a different route. Here are the options that work today, when to use each one, and the one setting that saves most people a headache with photos.',
    sections: [
      {
        h: 'Option 1: Use a browser-based transfer on the same Wi-Fi',
        blocks: [
          'If both devices are on the same Wi-Fi network, the quickest route for a handful of files is a browser tool. Nothing needs to be installed on the iPhone or the PC.',
          {
            ol: [
              'Open [DefyShare](/) in Safari on the iPhone and in any browser on the PC.',
              'Check that both show the same network at the top of the page. Devices on the same Wi-Fi join the same room automatically.',
              'On the iPhone, tap **Add files**, then choose **Photo Library** or **Choose Files**.',
              'On the PC, the files appear in the list within a few seconds. Click **Download**.',
            ],
          },
          'Shared items are deleted automatically after 3 hours, so this is meant for moving files, not storing them. If several people use the same network, use **Send to** to pick your PC so the files only appear there.',
        ],
      },
      {
        h: 'Option 2: iCloud Photos or iCloud Drive',
        blocks: [
          'If you already pay for iCloud storage, install the **iCloud for Windows** app from the Microsoft Store and turn on Photos and iCloud Drive. Your iPhone photos and the files you keep in iCloud Drive then sync to a folder on your PC.',
          'This is the best choice for an ongoing, automatic backup of your camera roll. It is slower for a one-off transfer, because files have to upload to iCloud first and then download to the PC.',
        ],
      },
      {
        h: 'Option 3: A cloud drive you already use',
        blocks: [
          'Google Drive, OneDrive and Dropbox all have iPhone apps. Upload from the phone, then open the same account in a browser on the PC. This works on any network, even if the phone is on mobile data, but large videos can take a while to upload and they will use your cloud storage quota.',
        ],
      },
      {
        h: 'Option 4: Email or a messaging app (small files only)',
        blocks: [
          'Emailing a file to yourself is fine for a document or a couple of photos. Most email providers limit attachments to around 20–25 MB, and messaging apps often compress photos and videos, which lowers their quality.',
        ],
      },
      {
        h: 'Avoid the HEIC photo problem',
        blocks: [
          'iPhones save photos in the HEIC format by default. Windows 10 and 11 can open HEIC files once you install the free **HEIF Image Extensions** from the Microsoft Store. If you would rather get JPEG files that open everywhere, go to **Settings → Camera → Formats** on the iPhone and choose **Most Compatible**. New photos are then saved as JPEG; existing photos stay as they are.',
          { tip: 'Videos recorded in HEVC (H.265) may also need the HEVC Video Extensions on Windows to play in the built-in Photos app. Most other players, like VLC, play them without extra software.' },
        ],
      },
      {
        h: 'Which option should you choose?',
        blocks: [
          {
            ul: [
              '**A few files right now, same Wi-Fi:** a browser transfer such as DefyShare.',
              '**Your whole photo library, automatically:** iCloud for Windows.',
              '**Phone and PC on different networks:** a cloud drive.',
              '**One small document:** email it to yourself.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'transfer-files-android-to-pc',
    title: 'How to Move Photos and Files from an Android Phone to a PC Over Wi-Fi',
    description: 'Send photos, videos and documents from Android to a Windows PC wirelessly: Quick Share, Phone Link, Google Photos or a browser tool, compared.',
    published: '2026-10-23',
    updated: '2026-10-23',
    readMinutes: 5,
    intro:
      'Plugging your phone into a USB port still works, but most of the time you just want one photo or a PDF on your computer without hunting for a cable. Android has more wireless options than ever. This guide explains each one so you can pick the right tool for the job.',
    sections: [
      {
        h: 'Quick Share for Windows',
        blocks: [
          'Google\'s **Quick Share** (formerly Nearby Share) works between Android phones and Windows PCs. Install the Quick Share app for Windows from Google, sign in or set visibility, then share from your phone and pick the PC. It uses Wi-Fi and Bluetooth, so both need to be switched on, and the devices need to be close together.',
        ],
      },
      {
        h: 'Phone Link',
        blocks: [
          'Microsoft\'s **Phone Link** app on Windows pairs with the **Link to Windows** app on Android. Once linked, recent photos from your phone appear on the PC and you can drag them to a folder. It is handy if you also want texts and notifications on your computer, but setup takes a few minutes.',
        ],
      },
      {
        h: 'A browser on both devices',
        blocks: [
          'When you are on someone else\'s computer, or you do not want to install anything, a browser tool is the fastest route:',
          {
            ol: [
              'Connect the phone and the PC to the same Wi-Fi.',
              'Open [DefyShare](/) in Chrome on the phone and in any browser on the PC.',
              'Tap **Add files** on the phone and pick your photos, videos or documents.',
              'Download them on the PC. Everything is deleted automatically after 3 hours.',
            ],
          },
          'This also works the other way round, from PC to phone, and with any file type, including ZIP, APK and PDF files.',
        ],
      },
      {
        h: 'Google Photos',
        blocks: [
          'If backup is turned on in Google Photos, every photo you take is already uploaded. Open photos.google.com on the PC and download what you need. It is ideal for photos but does not help with documents or other files.',
        ],
      },
      {
        h: 'Tips for faster transfers',
        blocks: [
          {
            ul: [
              'Stay on the **5 GHz** band of your router if it has one, and keep the phone near the router.',
              'Keep the phone\'s screen on while a big upload finishes. Battery savers can pause browser uploads in the background.',
              'Turn off VPN apps for the transfer. A VPN routes traffic through a distant server and can also place your phone on a different network from your PC.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'share-files-between-mac-and-windows',
    title: 'How to Share Files Between a Mac and a Windows PC',
    description: 'Move files between macOS and Windows: built-in network file sharing, a USB drive formatted correctly, cloud storage, or a quick browser transfer.',
    published: '2026-10-23',
    updated: '2026-10-23',
    readMinutes: 6,
    intro:
      'Macs and Windows PCs speak to each other better than they used to, but there is still no single built-in button that sends a file from one to the other. Here are four approaches, from a quick one-off transfer to a permanent shared folder.',
    sections: [
      {
        h: 'For a quick one-off transfer: use the browser',
        blocks: [
          'Open [DefyShare](/) on both computers while they are on the same network, drag the files onto the page on one computer, and download them on the other. You can drop a whole folder too. Nothing is installed and nothing needs configuring.',
        ],
      },
      {
        h: 'For a permanent shared folder: SMB file sharing',
        blocks: [
          'Both systems support SMB, the standard Windows file-sharing protocol.',
          {
            ol: [
              'On the Mac, open **System Settings → General → Sharing** and turn on **File Sharing**. Click the info button to add the folder you want to share.',
              'Under **Options**, enable SMB sharing for your user account.',
              'Note the address shown, such as smb://192.168.1.20.',
              'On the Windows PC, open File Explorer and type **\\\\192.168.1.20** (using your Mac\'s address) in the address bar, then sign in with your Mac username and password.',
            ],
          },
          'Sharing in the other direction works too: share a folder on Windows, then in the Mac Finder choose **Go → Connect to Server** and enter smb:// followed by the PC\'s address.',
        ],
      },
      {
        h: 'Using a USB drive? Format it as exFAT',
        blocks: [
          'Drives formatted for Mac (APFS or Mac OS Extended) cannot be written by Windows, and NTFS drives are read-only on a Mac without extra software. **exFAT** works fully on both and supports files larger than 4 GB. Formatting erases the drive, so copy anything important off it first.',
        ],
      },
      {
        h: 'Cloud storage',
        blocks: [
          'iCloud Drive (with iCloud for Windows), OneDrive, Google Drive and Dropbox all have apps for both systems. They are the easiest way to keep the same files in sync on both computers over time.',
        ],
      },
    ],
  },
  {
    slug: 'airdrop-alternatives-windows-android',
    title: 'AirDrop Alternatives for Windows and Android: What Actually Works',
    description: 'An honest comparison of AirDrop alternatives for Windows, Android and mixed households: Quick Share, LocalSend, browser tools and cloud links.',
    published: '2026-10-23',
    updated: '2026-10-23',
    readMinutes: 7,
    intro:
      'AirDrop is fast and simple, but it only works between Apple devices. As soon as a Windows PC or an Android phone is involved, you need something else. There is no single perfect replacement, so here is what each popular option is good at and where it falls short.',
    sections: [
      {
        h: 'Quick Share (Google)',
        blocks: [
          '**Best for:** Android phones and Windows PCs.',
          'Quick Share is built into most Android phones and has a free Windows app. It is fast because it sends files directly over Wi-Fi and Bluetooth. It does not support iPhones or Macs.',
        ],
      },
      {
        h: 'LocalSend',
        blocks: [
          '**Best for:** people who are happy to install an app on every device.',
          'LocalSend is a free, open-source app for Windows, macOS, Linux, Android and iOS. Files travel directly between devices on your local network without going through the internet. The trade-off is that every device needs the app installed.',
        ],
      },
      {
        h: 'Browser-based tools',
        blocks: [
          '**Best for:** mixed devices, guest computers, and when you cannot install anything.',
          'Browser tools work on anything with a modern browser. Some send files directly between browsers; others, like [DefyShare](/), upload files to temporary storage that only devices on your network can see, then delete them. DefyShare deletes everything after 3 hours, lets you send to specific devices or groups, and also shares text and links.',
          'The trade-off: files pass through the internet, so speed depends on your connection, and very large files are slower than a direct local transfer.',
        ],
      },
      {
        h: 'Cloud links (Google Drive, OneDrive, WeTransfer)',
        blocks: [
          '**Best for:** sending to someone who is not on your network.',
          'Upload once and share a link. These work anywhere, but they usually need an account, free tiers limit storage or file size, and files stay online until you remove them or they expire.',
        ],
      },
      {
        h: 'Quick comparison',
        blocks: [
          {
            ul: [
              '**iPhone ↔ Windows:** LocalSend, a browser tool, or a cloud link.',
              '**Android ↔ Windows:** Quick Share is the most seamless; a browser tool if you cannot install it.',
              '**Mac ↔ Android:** LocalSend or a browser tool.',
              '**To someone far away:** a cloud link.',
            ],
          },
          { tip: 'Whatever you use, check the file arrived intact before deleting the original, especially for videos and archives.' },
        ],
      },
    ],
  },
  {
    slug: 'send-large-files-over-wifi',
    title: 'How to Send Large Files Between Devices on the Same Wi-Fi',
    description: 'Practical tips for moving big videos and archives between your devices over Wi-Fi: what limits speed, how to speed it up, and when to use a cable.',
    published: '2026-10-23',
    updated: '2026-10-23',
    readMinutes: 5,
    intro:
      'Sending a 2 GB video from your phone to your laptop should not be painful, but it often is. Almost always, the limit is not the file itself: it is the network path the file takes. Here is what affects speed and how to get large files across quickly.',
    sections: [
      {
        h: 'What decides how fast it goes',
        blocks: [
          {
            ul: [
              '**Your upload speed.** Tools that pass files through the internet, including DefyShare, are limited by your internet upload speed, which is often much lower than your download speed.',
              '**Your Wi-Fi signal.** Distance, walls and crowded channels reduce throughput. The 5 GHz or 6 GHz band is usually much faster than 2.4 GHz at short range.',
              '**The device going to sleep.** Phones pause background uploads to save battery.',
            ],
          },
        ],
      },
      {
        h: 'How to speed things up',
        blocks: [
          {
            ol: [
              'Move closer to the router and connect to its 5 GHz network.',
              'Plug the computer into the router with an Ethernet cable if you can. Only one side of the transfer then depends on Wi-Fi.',
              'Keep the phone\'s screen on and the browser open until the upload finishes.',
              'Pause other big uploads, such as cloud photo backup, while you transfer.',
              'Turn off VPNs during the transfer.',
            ],
          },
          'DefyShare splits large files into parts and uploads several at once, which makes better use of your connection. Progress is shown for every file, and failed parts are retried automatically.',
        ],
      },
      {
        h: 'Should you compress large files?',
        blocks: [
          'Zipping does not make videos or photos noticeably smaller, because they are already compressed. It is still useful for bundling many small files into one, which transfers more reliably than hundreds of separate items.',
        ],
      },
      {
        h: 'When a cable or drive is the better choice',
        blocks: [
          'For tens of gigabytes, such as a full camera card or a phone backup, a USB cable or an external drive is faster and does not depend on your internet connection at all. Wireless tools shine for everyday files, not for moving an entire disk.',
        ],
      },
    ],
  },
  {
    slug: 'send-a-folder-to-another-device',
    title: 'How to Send a Whole Folder to Another Device',
    description: 'Send an entire folder, keeping its structure, from a computer or phone to another device. Includes how to zip folders on iPhone and Android.',
    published: '2026-10-23',
    updated: '2026-10-23',
    readMinutes: 4,
    intro:
      'Many sharing tools only accept individual files, so sending a project folder means selecting files one by one and losing the folder structure. Here is how to send a folder in one go.',
    sections: [
      {
        h: 'From a computer',
        blocks: [
          'Desktop browsers can upload a whole folder. In [DefyShare](/), either drag the folder onto the page or click **Folder** and choose it. Every file inside is uploaded, and the folder path is shown next to each file on the receiving device, so you can tell where each one came from.',
          { tip: 'Folders with thousands of tiny files upload faster as a single ZIP. On Windows, right-click the folder and choose **Compress to ZIP file**; on a Mac, right-click and choose **Compress**.' },
        ],
      },
      {
        h: 'From an iPhone or iPad',
        blocks: [
          'Mobile browsers cannot pick a folder directly, so compress it first:',
          {
            ol: [
              'Open the **Files** app and find the folder.',
              'Press and hold the folder, then tap **Compress**. A ZIP file appears next to it.',
              'Share the ZIP file. On the receiving computer, double-click it to unzip.',
            ],
          },
        ],
      },
      {
        h: 'From an Android phone',
        blocks: [
          'Most Android file managers, including Files by Google on recent versions and the built-in file managers from Samsung and Xiaomi, can compress a folder: select it, open the menu and choose **Compress** or **Create ZIP**. Then share the ZIP file.',
        ],
      },
    ],
  },
  {
    slug: 'copy-text-and-links-between-phone-and-computer',
    title: 'How to Copy Text and Links Between Your Phone and Computer',
    description: 'Move a link, a code, an address or a long note from your phone to your computer and back, without emailing yourself.',
    published: '2026-10-23',
    updated: '2026-10-23',
    readMinutes: 4,
    intro:
      'You found a link on your phone and want to open it on your laptop, or you need a Wi-Fi password from your computer on your phone. Emailing yourself works, but there are quicker ways.',
    sections: [
      {
        h: 'Use a shared text box',
        blocks: [
          'Open the **Text** tab in [DefyShare](/) on both devices on the same Wi-Fi. Paste on one device and press **Share**; it appears on the other instantly. Links become clickable chips, long notes can be expanded, and a copy button puts the text on the other device\'s clipboard. Text is deleted after 3 hours.',
        ],
      },
      {
        h: 'Built-in options',
        blocks: [
          {
            ul: [
              '**Apple devices:** Universal Clipboard lets you copy on an iPhone and paste on a Mac signed in to the same Apple Account, with Wi-Fi and Bluetooth on.',
              '**Windows and Android:** Windows clipboard history can sync with an Android phone through Microsoft SwiftKey when you sign in with the same Microsoft account.',
              '**Notes apps:** Google Keep, Apple Notes and OneNote sync across devices if you are signed in on both.',
            ],
          },
        ],
      },
      {
        h: 'A note on sensitive text',
        blocks: [
          'Avoid pasting passwords, card numbers or recovery codes into any shared tool on a public or shared network. Use your password manager\'s own sync for those.',
        ],
      },
    ],
  },
  {
    slug: 'is-it-safe-to-share-files-online',
    title: 'Is It Safe to Share Files Online? A Plain-English Guide',
    description: 'What really happens to your files when you share them online, the risks on public Wi-Fi, and simple habits that keep personal files private.',
    published: '2026-10-23',
    updated: '2026-10-23',
    readMinutes: 6,
    intro:
      'Most file-sharing tools are safe for everyday files, but "safe" depends on where your files go, who else can see them and how long they stay online. This guide explains the questions worth asking, and exactly how DefyShare handles your files.',
    sections: [
      {
        h: 'Three questions to ask about any sharing tool',
        blocks: [
          {
            ol: [
              '**Where do my files go?** Directly to the other device, or through a server or cloud storage?',
              '**Who can see them?** Anyone with a link, anyone on the network, or only the person I pick?',
              '**How long do they stay?** Until I delete them, until a deadline, or forever?',
            ],
          },
        ],
      },
      {
        h: 'How DefyShare handles your files',
        blocks: [
          {
            ul: [
              'Files are uploaded over an encrypted connection (HTTPS) to private cloud storage. They are never publicly listed.',
              'Devices are grouped into a room by the network they connect from. Files shared with **Everyone** are visible to every device in that room.',
              'Files sent to a specific device or a group are only shown to those devices and the sender.',
              'Every file and text is **permanently deleted 3 hours** after it is shared. You can delete anything sooner.',
              'There are no accounts, and we do not sell your data.',
            ],
          },
          'Because rooms are based on your network, a busy shared network, such as a café, a dorm or an office, may have other people in the same room. Use **Send to** to pick your own device rather than sharing with Everyone.',
        ],
      },
      {
        h: 'Extra care on public Wi-Fi',
        blocks: [
          {
            ul: [
              'Do not share identity documents, bank statements or medical records on public networks.',
              'Delete files as soon as they have arrived instead of waiting for them to expire.',
              'For truly sensitive files, use a tool that encrypts the file itself before it leaves your device, such as a password-protected archive, and share the password separately.',
            ],
          },
        ],
      },
      {
        h: 'Watch out for files you receive',
        blocks: [
          'Only open files you expected. Be careful with program files (.exe, .apk, .dmg) and with documents that ask you to "enable content" or macros. Keep your operating system and antivirus up to date.',
        ],
      },
    ],
  },
  {
    slug: 'files-not-showing-on-other-device',
    title: 'Shared a File but It Is Not Showing on the Other Device? Here Is the Fix',
    description: 'Troubleshoot files that do not appear on your other device in DefyShare: network, VPN, mobile data, Send to settings, expiry and uploads that did not finish.',
    published: '2026-10-23',
    updated: '2026-10-23',
    readMinutes: 5,
    intro:
      'DefyShare puts devices in the same room when they connect to the internet through the same network. If a file does not appear on your other device, one of the issues below is almost always the reason. Work through them in order.',
    sections: [
      {
        h: '1. Check both devices show the same network',
        blocks: [
          'Look at the network card at the top of the page on both devices. The address shown should match. If it does not, the devices are in different rooms:',
          {
            ul: [
              '**Phone on mobile data:** switch the phone to your Wi-Fi.',
              '**VPN or private relay switched on:** turn off VPN apps, and on iPhone turn off iCloud Private Relay for that Wi-Fi network (Settings → Wi-Fi → tap the network).',
              '**Guest network:** some routers put the guest Wi-Fi on a different internet connection. Connect both devices to the same network name.',
            ],
          },
        ],
      },
      {
        h: '2. Check who you sent it to',
        blocks: [
          'Files sent to a specific device or group only appear for them. On the sending device, look at the **To** label under the file. Tap it to change the recipient, or choose **Everyone**.',
        ],
      },
      {
        h: '3. Make sure the upload finished',
        blocks: [
          'A file appears on other devices only after its upload completes. If the progress list shows **failed**, tap **Retry**. On phones, keep the screen on until the upload finishes, because background uploads can be paused.',
        ],
      },
      {
        h: '4. Has it expired?',
        blocks: [
          'Everything is deleted 3 hours after it is shared. The time left is shown next to each file. Share it again if it has expired.',
        ],
      },
      {
        h: '5. Refresh the page',
        blocks: [
          'New files appear instantly, but if a device has been asleep for a long time, refreshing the page reconnects it straight away.',
        ],
      },
    ],
  },
  {
    slug: 'install-defyshare-as-an-app',
    title: 'How to Install DefyShare as an App on Your Phone or Computer',
    description: 'Add DefyShare to your home screen, taskbar or dock so it opens like a normal app, on Android, iPhone, Windows, Mac and Chromebook.',
    published: '2026-10-23',
    updated: '2026-10-23',
    readMinutes: 3,
    intro:
      'DefyShare is a web app, so you can install it straight from the browser. It then opens in its own window, gets its own icon, and starts faster. There is nothing to download from an app store.',
    sections: [
      {
        h: 'Android (Chrome)',
        blocks: [
          {
            ol: ['Open [DefyShare](/) in Chrome.', 'Tap **Install** in the settings menu, or open the Chrome menu (⋮) and tap **Install app** or **Add to Home screen**.', 'Confirm, and the icon appears on your home screen.'],
          },
        ],
      },
      {
        h: 'iPhone and iPad (Safari)',
        blocks: [
          {
            ol: ['Open DefyShare in Safari.', 'Tap the **Share** button.', 'Scroll down and tap **Add to Home Screen**, then **Add**.'],
          },
        ],
      },
      {
        h: 'Windows, Mac and Chromebook (Chrome or Edge)',
        blocks: [
          'Click the **Install** button at the top of the page, or the install icon at the right of the address bar. DefyShare then appears in your Start menu, Launchpad or app shelf and opens in its own window.',
          { tip: 'To remove it later, uninstall it like any other app, or open it and choose Uninstall from the window menu.' },
        ],
      },
    ],
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
