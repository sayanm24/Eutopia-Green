// ------------------------------------------------------------------
//  Everything you may want to change is in this file.
//  Save it, refresh the page, done. No build step needed.
// ------------------------------------------------------------------
window.EG = {
  // Your own logo: put the file in assets/ and write its name here (svg, png or webp).
  // The header, the tab icon and the looping loader all use this one file.
  logo: "assets/logo.svg",

  // E-waste fact. Change the numbers and the source together.
  ewaste: {
    totalLakhTonnes: 14,          // one screen on the page = 1 lakh tonnes
    notProcessedLakhTonnes: 4,    // these screens stay dark
    notProcessedPercent: 29,
    year: "2024-25",
    source: "CPCB data, published by the Press Information Bureau (PIB)"
  },

  // Example used on the card, the laptop screen and the slider. All of it is marked as an example on the page.
  example: {
    monthlyJunk: 140,             // rupees of junk one home gives in a month (your estimate)
    months: 24,
    credit: 3360,                 // 140 x 24
    devicePrice: 15000            // price of one repaired device (your estimate)
  },

  // How people reach you. Leave empty to hide. WhatsApp: country code + number, digits only, like "919812345678".
  contact: { whatsapp: "", email: "team.eutopiaventures@gmail.com" },

  // The waiting line. Fill this to open it (steps in README.md). Until then nobody gets a number,
  // the page says that the line is not open, and tickets stay in the visitor's own browser.
  firebase: { projectId: "", apiKey: "", collection: "pickup_requests" }
};
