// What the site may claim. Everything the site says is either in Lavender today or listed here as
// coming soon: those parts carry a "Coming soon" badge until they ship. When one ships (it is in the
// app and in CONTRACTS.md of the app), delete its line here and rebuild.
export const SOON = {
  "mail-server": "Hosted mailboxes on your own domain, served by Lavender itself",
  "email-routing": "Cloudflare Email Routing set up for you, for a mail server at home",
  "dns-checker": "The deliverability screen: your domain's DNS records, checked, with the exact fixes",
  "fun-plugins": "Garden, Seasons, Themes, Sounds and the other official plugins (CONTRACTS.md §11.13)",
  imports: "Importing old mail from .mbox files and other services",
};
export const soon = key => key in SOON;
