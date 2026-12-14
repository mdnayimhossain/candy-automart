/**
 * Candy AutoMart — Store & Contact Configuration
 * Update social links (Facebook, Instagram, Discord) or Showroom Address anytime here.
 */
window.CANDY_CONFIG = {
  storeName: "Candy AutoMart",
  brandShort: "Candy",
  brandSuffix: "AutoMart",
  tagline: "Cars • Accessories • Decorations",
  ownerName: "MD. Nayim Hossain",

  contact: {
    phoneDisplay: "01642-470613",
    phoneRaw: "+8801642470613",
    telHref: "tel:+8801642470613",

    email: "md.nayimhoosain.me.bd@gmail.com",
    // Opens Gmail compose directly in a new tab to send a message
    gmailComposeHref:
      "https://mail.google.com/mail/?view=cm&fs=1&to=md.nayimhoosain.me.bd@gmail.com&su=Inquiry%20from%20Candy%20AutoMart",
    mailtoHref: "mailto:md.nayimhoosain.me.bd@gmail.com",

    // Address left blank intentionally — add your showroom address below when ready
    address: "",
    addressPlaceholder: "Showroom address will be added soon",
  },

  socials: {
    // Active messaging channels
    whatsapp: {
      label: "WhatsApp",
      url: "https://wa.me/8801642470613?text=Hello%20Candy%20AutoMart!%20I%20want%20to%20inquire%20about%20a%20car%20or%20accessory.",
      active: true,
    },
    telegram: {
      label: "Telegram",
      url: "https://t.me/+8801642470613",
      active: true,
    },
    discord: {
      label: "Discord",
      // Replace with your exact Discord invite or user profile link if desired
      url: "https://discord.com/app",
      active: true,
    },

    // Blank placeholders (owner will add later)
    facebook: {
      label: "Facebook",
      url: "",
      active: false,
    },
    instagram: {
      label: "Instagram",
      url: "",
      active: false,
    },
  },

  currencySymbol: "৳",
  freeShippingThreshold: 5000,
  standardShippingFee: 120,
  promoCodes: {
    CANDY10: 0.1, // 10% discount
    NAYIM5: 0.05, // 5% discount
  },
};
