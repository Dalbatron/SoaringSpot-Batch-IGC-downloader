# Privacy Policy — SoaringSpot Batch IGC Downloader

_Last updated: 24 July 2026_

## Summary

SoaringSpot Batch IGC Downloader does not collect, transmit, sell, or share any
personal data. Everything the extension does happens locally in your browser. The
developer has no server and receives no information about you or your use of the
extension.

## What the extension does

When you open a SoaringSpot daily results page and click the extension, it reads
the contents of that page to find the IGC tracklog download links, then downloads
those files to your computer's Downloads folder. It communicates only with
`www.soaringspot.com` and `archive.soaringspot.com` — the same servers your browser
already contacts when you view the page — and only to fetch the IGC files you asked
for.

## What data is stored, and where

The extension stores a single list in your browser's local extension storage
(`chrome.storage.local`): the file names it has already downloaded for a given
contest folder. This list exists only to skip files you already have when you run
the extension again. It is stored on your device, is never transmitted anywhere,
and is not accessible to the developer or any third party.

You can erase this list at any time by removing the extension, or by clearing the
extension's storage from your browser.

## What data is NOT collected

The extension does not collect or transmit:

- Personally identifiable information (name, email, address, etc.)
- Authentication information, passwords, or cookies
- Browsing history or activity on other sites
- Location, device, or usage analytics
- Any content from pages other than the SoaringSpot results page you are viewing
  when you invoke the extension

## Permissions and why they are needed

- **downloads** — to save the IGC files to your Downloads folder.
- **storage** — to keep the local "already downloaded" list described above.
- **activeTab / scripting** — to read the results table on the SoaringSpot page you
  are currently viewing, when you click the extension, in order to find the download
  links.
- **host permissions** for `www.soaringspot.com` and `archive.soaringspot.com` — so
  the extension can read those pages and download the IGC files from them.

The extension has no access to any other website.

## Third parties

The IGC files themselves are hosted by SoaringSpot (Naviter d.o.o.). Downloading
them is subject to SoaringSpot's own terms and privacy practices. This extension is
an independent, unofficial tool and is not affiliated with, endorsed by, or operated
by Naviter d.o.o.

## Children

The extension is a utility for downloading gliding flight logs and is not directed
at children. It collects no data from anyone.

## Changes

If this policy changes, the updated version will be published together with the
extension. The "Last updated" date above will reflect the change.

## Contact

For questions about this policy, contact the extension developer through the Chrome
Web Store listing.
