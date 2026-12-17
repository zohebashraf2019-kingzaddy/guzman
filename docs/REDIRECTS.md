# Old → new routes (301/308, in next.config.mjs)

| Old | New |
|---|---|
| /shop, /rentals/ | /en/rentals |
| /rentals/tables-chair/ | /en/rentals?cat=tables-chairs |
| /rentals/bounce-houses/ | /en/rentals?cat=bounce-houses |
| /rentals/combo-bounce-house/ | /en/rentals?cat=combos |
| /rentals/water-slides/ | /en/rentals?cat=water-slides |
| /rentals/tablecloths/ | /en/rentals?cat=linens |
| /rentals/tents/ | /en/rentals?cat=tents |
| /product/8-foot-regtangular-table/ | /en/rentals/table-8ft-rect |
| /product/white-resin-chair/ | /en/rentals/chair-white-resin |
| /product/60-round-table-8-chair-set/ | /en/rentals/set-round-8 |
| /product/set-rectangle-table-8-white-plastic-chair/ | /en/rentals/set-rect-8 |
| /product/mini-combo-dry-rental/ | /en/rentals/mini-combo-dry |
| /product/redline-rapids-water-slide-18ft-rental/ | /en/rentals/redline-rapids-18 |
| /product/palm-wave-water-slide-16ft-rental/ | /en/rentals/palm-wave-16 |
| /product/dolphin-water-slide-15ft-rental/ | /en/rentals/dolphin-15 |
| /home-2/, /contact-us | /en/contact |
| /faq, /rental-policy, any other path | /{en or es}/same-path (middleware, by cookie or browser language) |

Crawl the old sitemap before DNS cutover and add any product URLs not listed here.
