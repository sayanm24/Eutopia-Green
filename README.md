# Eutopia Green website

**Open it on your PC:** double-click `start.bat`. It opens http://localhost:5178 and also prints an address for your phone on the same Wi-Fi.
(No Node.js? `site/index.html` also opens by itself with a double-click.)

**Put it online (Vercel):** upload the `site` folder, or set *Root Directory* to `site`. There is no build command.

**Change things:** open `site/config.js`. Logo, e-waste numbers and source, example prices, WhatsApp number, email and Firebase are all there.

## Your own logo
1. Put your file in `site/assets/`, for example `site/assets/my-logo.svg` (svg, png or webp, square works best).
2. In `site/config.js` set `logo: "assets/my-logo.svg"`.
The header, the browser tab, the card and the looping loader all switch to it.

## Open the waiting line
Until one of these is filled in, the page says that the line is not open and a ticket stays in the visitor's own browser. With both filled in, Firebase is used.

**WhatsApp only:** the ticket opens a chat with the details and you reply with the number yourself. Put the number in `contact.whatsapp`, digits only with 91 in front.

**Firebase (opens the waiting line):** each crate gets the next number, and the page shows which number you are on.

1. In the Firebase console create a Firestore database.
2. Add a collection `line` with one document `state` and two **number** fields: `last` = 0 and `served` = 0.
3. Paste the rules below in Firestore > Rules.
4. Put `projectId` and `apiKey` in `site/config.js`.
5. Send one test crate yourself, check that it arrives as `pickup_requests/1`, then delete it and set `last` back to 0.

Every day: open `pickup_requests`, call the lowest number you have not collected, and after the pickup set `served` in `line/state` to that number. Everyone waiting sees the line move within 30 seconds.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /line/state {
      allow read: if true;                       // only two numbers, nothing private
      allow update: if request.resource.data.diff(resource.data).affectedKeys().hasOnly(['last'])
        && request.resource.data.last == resource.data.last + 1
        && existsAfter(/databases/$(db)/documents/pickup_requests/$(string(request.resource.data.last)));
    }
    match /pickup_requests/{n} {
      allow create: if n == string(get(/databases/$(db)/documents/line/state).data.last + 1)
        && n == string(getAfter(/databases/$(db)/documents/line/state).data.last)
        && request.resource.data.keys().hasOnly(['place','things','name','phone','area','pin','note','createdAt'])
        && request.resource.data.name.size() < 80 && request.resource.data.phone.matches('^\\+91[6-9][0-9]{9}$')
        && request.resource.data.area.size() < 100 && request.resource.data.pin.matches('^[1-9][0-9]{5}$')
        && request.resource.data.note.size() <= 300 && request.resource.data.things.size() < 400;
      allow read, update, delete: if false;      // nobody can read names or phones from the site
    }
  }
}
```

The line was tested here with a stand-in for Firestore, not with a real Firebase project. Do step 5 before you share the site. Before a big launch, turn on App Check so nobody can fill the line with fake crates.
Read the requests in the Firebase console. Before launch, add App Check to keep spam out and write a short privacy note.

## Change the code
`npm install`, edit `src/`, then `npm run build`. The words are in `site/index.html`, the look in `site/css/style.css`.
The 3D objects are Python scripts for Blender in `tools/` (`atlas.py`, `models.py`, `hulls.py`, `sim.mjs 38 w`, `pack.py`, in that order).

Fonts: Shrikhand and Baloo 2 and Hind Siliguri (SIL Open Font License). 3D: three.js, cannon-es, fflate (MIT).
