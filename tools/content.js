/* All page content for the inner pages. Source: client PDFs (Website Content & Customer Journey, three forms) and the latest meeting requirements.
   Edit text here, then run:  node tools/build.js   */
const B = require('./build.js');
const { hero, plainHero, section, head2, pillars, steps, panels, callout, ctiles, svg, checklist, feature, deflist, faq, cards, note, btn, enq, picture, C } = B;
const pathCards = (opts, key) => `<div class="paths reveal">${opts.map((o, i) => `<div class="path${i === 0 ? ' path--feat' : ''}"><span class="path__ic">${svg(o[6])}</span><div class="path__body"><h3>${o[0]}</h3><p>${o[1]}</p></div><div class="path__foot">${i === 0 ? `<a class="btn btn--copper" href="${o[3]}" data-track="${key}-${i}">${o[2]}${B.arrow}</a>` : `<a class="path__cta" href="${o[3]}" data-track="${key}-${i}">${o[2]} <span aria-hidden="true">→</span></a>`}${o[4] ? `<a class="path__more" href="${o[4]}">About ${o[5]}</a>` : ''}</div></div>`).join('')}</div>`;
const optCards = (opts, key) => `<div class="cgrid cgrid--opts reveal">${opts.map((o, i) => `<div class="cg cg--opt"><span class="cg__n" aria-hidden="true">${i + 1}</span><div class="cg__body"><h3>${o[0]}</h3><p>${o[1]}</p></div><div class="cg__actions"><a class="btn btn--navy" href="${o[3]}" data-track="${key}-${i}">${o[2]}${B.arrow}</a>${o[4] ? `<a class="text-link" href="${o[4]}">About ${o[5]}</a>` : ''}</div></div>`).join('')}</div>`;
const PHONE = C.PHONE_DISPLAY, TEL = 'tel:' + C.PHONE_E164;
const WA = 'https://wa.me/919940423352?text=Hi%20POIENCE%2C%20I%20would%20like%20to%20know%20more.';

/* ---------- reusable FAQ sets (wording from the client PDF) ---------- */
const FAQ = {
  general: [
    ['What is POIENCE?', 'POIENCE is a technology-driven property management company that helps property owners rent, manage and maintain their properties while supporting tenants throughout their rental journey.'],
    ['Is POIENCE a real estate brokerage company?', 'POIENCE goes beyond conventional property brokerage. Our focus is on rental property management, maintenance, property assessment, tenant transitions and related property services.'],
    ['Where does POIENCE operate?', 'POIENCE currently focuses on the Chennai rental market, with plans to expand into additional locations.'],
    ['Who can use POIENCE?', 'Property owners, tenants, individuals looking for rental properties, service professionals and customers requiring property-related services can use POIENCE.'],
    ['How do I get started?', 'Select the relevant category on our website, submit your details and our team will contact you to understand your requirements.'],
    ['How will POIENCE contact me?', 'Our team will contact you using the contact details and preferred communication method provided in your enquiry.']
  ],
  owners: [
    ['Do you help find tenants?', 'Yes. We assist with property marketing, enquiries, visits, tenant screening and onboarding.'],
    ['Do you manage properties after tenants move in?', 'Yes. Property management services can include tenant coordination, rent follow-ups, maintenance and property-related support, depending on the selected service arrangement.'],
    ['Can I register more than one property?', 'Yes. Property owners can submit multiple properties for rental and management services.'],
    ['Can I use only one POIENCE service?', 'Yes. You can enquire about individual services such as property assessment, exit valuation and maintenance without subscribing to complete property management.'],
    ['How do I know the status of my property?', 'Our team will provide updates through agreed communication channels. Digital owner dashboards can be introduced as the platform evolves.']
  ],
  tenants: [
    ['Can I submit my rental requirements without creating an account?', 'Yes. You can initially submit basic requirements through the website enquiry form. Additional information may be requested when necessary.'],
    ['Can POIENCE help me find another tenant before I vacate?', 'Yes. Through Earn While You Exit, we can coordinate prospective tenant enquiries and property visits, subject to owner approval.'],
    ['Can I sell my furniture when moving out?', 'You can enquire about listing eligible furniture and appliances through the POIENCE marketplace.'],
    ['Can tenants request maintenance?', 'Yes. Tenants can submit maintenance requests through the website or contact our team.'],
    ['How will POIENCE contact me?', 'Our team will contact you using the contact details and preferred communication method provided in your enquiry.']
  ],
  assessment: [
    ['What is a property assessment?', 'It is an evaluation of your property\'s rental potential based on location, configuration, condition and prevailing rental market information.'],
    ['What information do I receive?', 'The report includes comparable rental market information, estimated achievable rent, estimated time to rent and recommendations to improve rental prospects.'],
    ['How do you calculate expected rent?', 'We consider comparable properties, location, configuration, furnishing, property condition and available market information.'],
    ['Can you guarantee that my property will be rented within the estimated timeline?', 'No. The estimated timeline is an assessment based on available market conditions. Actual rental timelines depend on demand, pricing, property condition and other factors.'],
    ['Do I need to register my property to request an assessment?', 'You need to submit basic property details. Our team will guide you through any additional information required.']
  ],
  earn: [
    ['What is Earn While You Exit?', 'It is a POIENCE initiative that allows outgoing tenants to inform us about their notice period and participate in the process of finding the next tenant.'],
    ['How can I register?', 'Submit your name, contact number, property details and expected move-out date through the Earn While You Exit form.'],
    ['Can I earn money by referring a new tenant?', 'Eligible tenants can receive referral incentives when their referrals result in successful rentals, subject to the programme\'s terms and conditions.'],
    ['When will I receive the referral incentive?', 'The incentive will be processed according to the applicable programme terms after successful tenant onboarding and verification.'],
    ['Do I need my owner\'s permission to register?', 'You can submit your notice period details to POIENCE. Coordination with the owner and property visits will be handled in accordance with the rental agreement and the owner\'s consent.']
  ],
  exit: [
    ['What is exit valuation?', 'It is a structured property inspection during tenant handover to document the property\'s condition and identify damages and restoration requirements.'],
    ['What does the report include?', 'It covers walls, painting, electrical fittings, plumbing, civil work, appliances, furniture, fixtures and cleaning requirements.'],
    ['Will I receive photographs of damages?', 'Photographic documentation can be included as part of the inspection report.'],
    ['Does the report include repair costs?', 'Where sufficient information is available, estimated restoration costs can be included. Final costs may depend on actual contractor quotations and the scope of work.'],
    ['Does POIENCE decide how much of the security deposit should be deducted?', 'POIENCE can provide documented inspection findings and restoration estimates to support the settlement process. Final deposit deductions must be determined in accordance with the rental agreement and applicable law.']
  ],
  maintenance: [
    ['What maintenance services does POIENCE provide?', 'We coordinate painting, cleaning, electrical, plumbing, civil work and appliance maintenance.'],
    ['Can tenants request maintenance?', 'Yes. Tenants can submit maintenance requests through the website or contact our team.'],
    ['Can owners request maintenance for vacant properties?', 'Yes. Owners can request cleaning, painting, repairs and other work to prepare properties for rental.'],
    ['How is maintenance pricing calculated?', 'Pricing depends on the nature of the issue, materials required, labour and scope of work. An estimate will be communicated before work is authorised.'],
    ['Can I share photographs of the issue?', 'Yes. Photographs help our team understand and assess the requirement. Our team will let you know how to share them when they contact you.'],
    ['Do you provide emergency maintenance?', 'Emergency service availability depends on the location, nature of the issue and availability of service professionals. Contact our team directly for urgent requirements.']
  ]
};
const HOW5 = [['Tell us what you need', 'Choose the service or journey that fits your requirement.'], ['Submit your details', 'Share your property or service details through a short form.'],
  ['Our team reviews your requirement', 'The relevant POIENCE team looks at what you need.'], ['We contact you', 'We get in touch with the next steps and applicable service details.'],
  ['Confirm and get started', 'Confirm the service and we begin.']];

/* ---------- service-page template (what / who / included / process / deliverable / info needed / pricing / CTA) ---------- */
function servicePage(s) {
  let body = hero({ qtype: s.type, strip: s.strip || (s.incl || []).slice(0, 4).map((x, i) => [['search', 'home', 'doc', 'key'][i], x[0], x[1]]), img: s.img, alt: s.imgalt, eyebrow: s.eyebrow, h1: s.h1, lead: s.lead, buttons: [[s.cta, enq(s.type), 'cta-' + s.type], ['Contact POIENCE', 'contact.html']] });
  body += section(`<div class="split split--start intro-split"><div class="reveal" data-anim="left"><span class="eyebrow">${s.eyebrow}</span><h2 class="h2">${s.what_h}</h2><p class="lead" style="margin-top:20px">${s.what}</p></div><div class="panel panel--sand reveal" data-anim="right"><h3 class="h3">Who needs this</h3>${checklist(s.who)}</div></div>`);
  body += section(`${head2('What is included', s.incl_h, '', true)}${s.inclHtml || pillars(s.incl)}${s.after || ''}`, 'sand-2');
  body += steps(s.steps, s.steps_h);
  body += section(panels(
    `<span class="eyebrow">What you receive</span><h2 class="h2">${s.recv_h}</h2>${checklist(s.recv)}`,
    `<span class="eyebrow">What we need from you</span><h3 class="h3" style="margin:12px 0 20px">${s.need_h || 'Information to share'}</h3>${checklist(s.need)}`).replace('panel panel--navy', 'panel panel--navy dark') + callout('How pricing is decided', s.pricing) + (s.disclaimer ? note(s.disclaimer) : ''));
  if (s.more) body += s.more;
  body += faq(s.faq, 'sf');
  return { file: s.file, title: s.title, desc: s.desc, service: s.name, h1text: s.name, crumb: s.name, body, cta: { title: s.ctaTitle, buttons: [[s.cta, enq(s.type)], ['Contact POIENCE', 'contact.html']] }, og: s.og };
}

const NEED_BASIC = ['Your name and mobile number', 'Property location or locality and the apartment or building name', 'A short description of what you need'];
const PRICING_STD = 'POIENCE reviews your requirement first and then shares the applicable service details with you. Nothing is charged or confirmed through the website enquiry form.';

const pagesSvc = [
  {
    file: 'rental-management.html', name: 'Rental Management', type: 'owner-registration', title: 'Rental Management Services in Chennai | POIENCE',
    desc: 'Rental management for property owners in Chennai: tenant sourcing, owner and tenant due diligence, onboarding, rent handling when required and vacancy support.',
    eyebrow: 'Rental Management', h1: 'Find the right tenant. <em>Rent your property with confidence.</em>',
    lead: 'Find suitable tenants through structured property marketing, enquiries, visits and onboarding, with due diligence on both owner and tenant.',
    img: 'poience-images/rental-management-property-viewing-banner', imgalt: 'A POIENCE property manager showing a vacant apartment to a prospective tenant family', cta: 'Register My Property',
    what_h: 'Rental operations, handled for you.', what: 'Renting a property involves marketing, enquiries, visits, screening and onboarding. POIENCE coordinates these activities so owners are not managing each step alone.',
    who: ['Owners with a vacant apartment, independent house or other property to rent', 'Owners living in another city or country', 'Owners who want structured tenant sourcing and onboarding', 'Owners who want support when a tenant vacates'],
    incl_h: 'From first enquiry to a settled tenant.',
    incl: [['Tenant sourcing', 'Property marketing, enquiries and property visits to find suitable tenants.'], ['Due diligence', 'Owner and tenant due diligence as part of onboarding.'], ['Onboarding', 'Facilitating incoming tenant onboarding.'], ['Rent handling and vacancy support', 'Rent handling when required, plus support when the property falls vacant.']],
    steps_h: 'Five steps from <em>listing to move-in.</em>',
    steps: [['Register your property', 'Submit the property details and what you need.'], ['Requirement review', 'Our team reviews the property and your requirement.'], ['Marketing and enquiries', 'The property is marketed and prospective tenant enquiries are handled.'], ['Visits and screening', 'Visits are arranged and prospective tenants are screened.'], ['Onboarding', 'Suitable tenants are onboarded.']],
    recv_h: 'Clear, coordinated <em>rental support.</em>', recv: ['A single point of coordination for tenant sourcing', 'Visits arranged and enquiries handled by the POIENCE team', 'Updates through the communication channels agreed with you'],
    need: ['Your name, mobile number and preferred contact method', 'Property location, apartment or building name, type and configuration', 'Furnishing, current status (vacant, occupied or available soon)', 'Expected monthly rent and availability date, if you have them'],
    pricing: PRICING_STD,
    disclaimer: 'Rental timelines depend on demand, pricing and property condition and cannot be guaranteed.',
    more: section(`<div class="split split--start"><figure class="frame ratio-54 reveal"><picture>${picture('poience-images/modular-kitchen-interior', 'Apartment kitchen with yellow walls and tiled floor', { sizes: '(max-width: 700px) 100vw, 40vw' })}</picture></figure><div class="reveal" data-delay="1"><span class="eyebrow">After the tenant moves in</span><h2 class="h2">Need ongoing support? <em>Add property management.</em></h2><p class="lead" style="margin-top:20px">Property management can include tenant coordination, rent follow-ups, maintenance and property-related support, depending on the arrangement you choose.</p><div class="btn-row" style="margin-top:28px">${btn('Explore Property Management', 'property-management.html', 'navy')}</div></div></div>`),
    faq: FAQ.owners.slice(0, 4), ctaTitle: 'Ready to rent <em>your property?</em>'
  },
  {
    file: 'property-management.html', name: 'Property Management', type: 'property-management', title: 'Complete Property Management in Chennai | POIENCE',
    desc: 'Complete property management in Chennai: a dedicated property manager, regular visits, bills and invoices, rent follow-ups and maintenance coordination for owners.',
    eyebrow: 'Property Management', h1: 'Let POIENCE <em>manage your property.</em>',
    lead: 'Get assistance with rental operations, tenant coordination, maintenance and property-related follow-ups, whether you live in Chennai or elsewhere.',
    img: 'poience-images/property-management-owner-consultation-banner', imgalt: 'A POIENCE property manager reviewing property management details on a tablet with a couple', cta: 'Request Property Management',
    what_h: 'Ongoing care for an occupied or vacant property.', what: 'A rental property needs attention long after the tenant moves in. Property management brings tenant coordination, maintenance and follow-ups under one team.',
    who: ['Owners who do not want to manage the property day to day', 'Non-resident owners and owners based outside Chennai', 'Owners of occupied properties who need tenant coordination and follow-ups', 'Owners of vacant properties who want them kept in order'],
    incl_h: 'What property management can cover.',
    incl: [['A dedicated property manager', 'A named point of contact for your property.'], ['Regular property visits', 'Scheduled visits and updates on the condition of the property.'], ['Bills and invoices', 'Coordination of bills and invoices, including electricity bills and property taxes.'], ['Tenant and rent coordination', 'Tenant coordination and rent follow-ups, with rent handling when required.'], ['Maintenance coordination', 'Maintenance requests coordinated through POIENCE professionals.']],
    steps_h: 'How management <em>gets started.</em>',
    steps: [['Request property management', 'Tell us about the property and what you want managed.'], ['Requirement review', 'Our team reviews the property, its status and the support you need.'], ['Service arrangement', 'We agree the services that apply to your property.'], ['Onboarding', 'Your property is onboarded and a property manager is assigned.'], ['Ongoing support', 'Visits, coordination and updates through agreed channels.']],
    recv_h: 'One team for <em>your property.</em>', recv: ['A property manager as your point of contact', 'Updates through agreed communication channels', 'Coordination of tenants, maintenance and property-related follow-ups'],
    need: ['Your name, mobile number and preferred contact method', 'Property location, apartment or building name, type and configuration', 'Whether the property is vacant, occupied or available soon', 'What you want help with (tenant coordination, maintenance, follow-ups)'],
    pricing: 'Property management services depend on the selected service arrangement. ' + PRICING_STD,
    more: section(`<div class="split split--start"><figure class="frame ratio-54 reveal"><picture>${picture('poience-images/high-rise-apartment-towers-sky-bridge', 'High-rise apartment tower with a connecting bridge', { sizes: '(max-width: 700px) 100vw, 40vw' })}</picture></figure><div class="reveal" data-delay="1"><span class="eyebrow">Part of a complete journey</span><h2 class="h2">Use one service, <em>or all of them.</em></h2><p class="lead" style="margin-top:20px">You can enquire about individual services such as property assessment, exit valuation and maintenance without subscribing to complete property management.</p><div class="btn-row" style="margin-top:28px">${btn('Explore all services', 'services.html', 'navy')}</div></div></div>`),
    faq: FAQ.owners, ctaTitle: 'Let POIENCE <em>manage your property.</em>'
  },
  {
    file: 'property-assessment.html', name: 'Property Assessment', type: 'property-assessment', title: 'Rental Property Assessment in Chennai | POIENCE',
    desc: 'Know your rental property\'s potential: a market-based assessment with comparable rents, estimated monthly rent, time to find a tenant and tips to improve prospects.',
    eyebrow: 'Property Assessment', h1: 'Know your property\'s rental potential <em>before you rent.</em>',
    lead: 'Not sure how much rent your property can generate or how long it might take to find a tenant? POIENCE evaluates your property against current market conditions and comparable rental properties.',
    img: 'poience-images/property-assessment-rental-potential-banner', imgalt: 'A POIENCE property assessor presenting an empty apartment to the owner', cta: 'Get My Property Assessed',
    what_h: 'A structured, market-based rental assessment.', what: 'POIENCE evaluates your property against current market conditions and comparable rental properties to provide a structured rental assessment.',
    who: ['Owners planning to rent a vacant property', 'Owners unsure what rent is achievable', 'Owners whose property has been vacant for some time', 'Owners who want to improve their property\'s rental prospects'],
    incl_h: 'What the report includes.',
    incl: [['Market analysis', 'Rental market analysis and comparable rental information.'], ['Estimated rent', 'Estimated achievable monthly rent.'], ['Time to rent', 'Estimated time to secure a tenant.'], ['Demand and competition', 'Property demand and competition in the locality.'], ['Recommendations', 'Recommendations to improve rental prospects.']],
    steps_h: 'From property details <em>to your report.</em>',
    steps: [['Submit property details'], ['Team reviews information'], ['Comparable market analysis'], ['Assessment prepared'], ['Report shared']],
    recv_h: 'A report you can <em>act on.</em>', recv: ['Comparable rental market information', 'Estimated achievable monthly rent', 'Estimated time to secure a tenant', 'Recommendations to improve your rental prospects'],
    need: ['Your name, mobile number and preferred contact method', 'Property location, apartment or building name, type and configuration', 'Furnishing and current status of the property'],
    pricing: PRICING_STD,
    faq: FAQ.assessment, ctaTitle: 'Find out what your property <em>can earn.</em>'
  },
  {
    file: 'earn-while-you-exit.html', name: 'Earn While You Exit', type: 'earn-while-you-exit', title: 'Tenant Notice Period & Referral Programme | POIENCE',
    desc: 'Moving out? Register your notice period with POIENCE, help find the next tenant and earn eligible referral incentives on successful rentals.',
    eyebrow: 'Earn While You Exit', h1: 'Planning to move out? <em>Inform us about your notice period.</em>',
    lead: 'Your move-out date creates an opportunity to plan the next rental cycle. POIENCE coordinates your property transition, and eligible tenants can earn referral incentives.',
    img: 'poience-images/earn-while-you-exit-tenant-moving-out-banner', imgalt: 'A couple signing papers among moving boxes while planning to move out', cta: 'Register My Notice Period',
    what_h: 'A smoother exit, and a chance to earn.', what: 'POIENCE helps coordinate your property transition by informing the owner, managing prospective tenant enquiries and facilitating property visits. Eligible tenants can also earn referral incentives by introducing prospective tenants.',
    who: ['Tenants who have given or are about to give notice', 'Tenants who want the property to be ready for the next occupant', 'Tenants who know someone who could take the property'],
    incl_h: 'What POIENCE does.',
    incl: [['Notice period', 'Register your notice period and record the expected vacancy date.'], ['Owner coordination', 'Coordinate with the owner, subject to the rental agreement and owner consent.'], ['Tenant enquiries', 'Coordinate property marketing and handle prospective tenant enquiries.'], ['Visits and onboarding', 'Arrange visits and facilitate incoming tenant onboarding.']],
    steps_h: 'From notice period <em>to referral reward.</em>',
    steps: [['Register notice period'], ['Owner coordination'], ['Tenant sourcing'], ['Property visits'], ['Successful onboarding'], ['Eligible referral incentive']],
    recv_h: 'A coordinated handover, <em>and a possible reward.</em>', recv: ['Coordination with the owner about your move-out', 'Prospective tenant enquiries and visits handled by POIENCE', 'An eligible referral incentive when your referral results in a successful rental, subject to the programme terms'],
    need_h: 'Details for your notice period', need: ['Name and contact details', 'Current property address and building name', 'Expected move-out date', 'Owner or property manager details, if available', 'Preferred contact time'],
    pricing: 'Referral incentives are processed according to the applicable programme terms after successful tenant onboarding and verification.',
    faq: FAQ.earn, ctaTitle: 'Moving out? <em>Let us help you exit well.</em>'
  },
  {
    file: 'exit-valuation.html', name: 'Exit Valuation', type: 'exit-valuation', title: 'Property Exit Valuation Services | POIENCE Chennai',
    desc: 'A structured property condition report at handover: walls, electrical, plumbing, civil work, appliances and cleaning, with photographs and repair cost estimates.',
    eyebrow: 'Exit Valuation', h1: 'Know exactly what your property needs <em>before the handover.</em>',
    lead: 'Tenant exits can involve questions about damage, painting, cleaning, fixtures and repairs. POIENCE provides a structured exit evaluation to document the property\'s condition.',
    strip: [['doc', 'Walls and painting', 'Stains, scratches and cracks'], ['key', 'Electrical and plumbing', 'Fittings, taps and leakage'], ['home', 'Civil work', 'Tiles, plaster and surfaces'], ['check', 'Appliances and fixtures', 'AC, fridge, doors and wardrobes']],
    img: 'poience-images/exit-valuation-property-inspection-banner', imgalt: 'A POIENCE property inspector checking the window of an empty apartment while the owner looks on', cta: 'Book My Exit Valuation',
    what_h: 'A documented condition report for handover.', what: 'POIENCE documents the property\'s condition and identifies the work required before the next occupancy.',
    who: ['Owners whose tenant is about to vacate', 'Tenants who want a documented handover', 'Owners preparing a property for the next occupancy'],
    incl_h: 'What is inspected.', inclHtml: deflist([['Walls and painting', 'Stains, scratches, cracks and repainting requirements.'], ['Electrical', 'Switches, lights, sockets and electrical fixtures.'], ['Plumbing', 'Taps, pipes, leakage and sanitary fittings.'], ['Civil work', 'Tiles, plastering, cracks and surface damage.'], ['Appliances', 'AC, fridge, washing machine and other provided appliances.'], ['Fixtures and furniture', 'Doors, windows, wardrobes, fittings and furniture.'], ['Cleaning', 'Kitchen, bathroom and overall property condition.']]),
    steps_h: 'From request <em>to report.</em>',
    steps: [['Submit request'], ['Schedule inspection'], ['Property visit'], ['Condition documented'], ['Report prepared'], ['Report shared']],
    recv_h: 'A structured <em>inspection report.</em>', recv: ['Inspection details for each area', 'Photographs of identified issues', 'Observations, repair and restoration requirements and recommendations', 'Estimated costs where assessed'],
    need: ['Your name, mobile number and preferred contact method', 'Property location and apartment or building name', 'Preferred inspection date'],
    pricing: PRICING_STD,
    more: section(`<div class="split split--start"><figure class="frame ratio-54 reveal"><picture>${picture('poience-images/empty-room-with-two-windows', 'An empty room with two windows, ready for inspection', { sizes: '(max-width: 700px) 100vw, 40vw' })}</picture></figure><div class="reveal" data-delay="1"><span class="eyebrow">Documented, not assumed</span><h2 class="h2">Findings you can <em>refer back to.</em></h2><p class="lead" style="margin-top:20px">POIENCE can provide documented inspection findings and restoration estimates to support the settlement process.</p></div></div>`),
    faq: FAQ.exit, ctaTitle: 'Book your <em>exit valuation.</em>'
  }
];

/* maintenance has category cards, so it is built separately */
function maintenancePage() {
  const cats = [
    ['Painting', 'Interior and exterior painting, touch-ups, wall repairs and repainting.', 'poience-images/living-room-red-cabinets', 'Apartment room with turquoise walls and a red TV unit'],
    ['Cleaning', 'Deep cleaning, bathroom, kitchen, full-property and move-in or move-out cleaning.', 'poience-images/blue-tiled-bathroom', 'Bathroom with a blue floor and patterned wall tiles'],
    ['Electrical', 'Troubleshooting, switches, sockets, lighting and general repairs.', null],
    ['Plumbing', 'Leakage, taps, pipes, bathroom and kitchen fittings.', 'poience-images/tiled-bathroom-with-water-heater', 'Bathroom with a water heater and wall tiles'],
    ['Civil work', 'Tile repairs, wall repairs, plastering, minor modifications and restoration.', 'poience-images/bright-hallway-tiled-floor', 'Apartment hallway with a polished tiled floor'],
    ['Appliances and AC', 'AC installation and servicing, refrigerator, washing machine, geyser and other appliance maintenance.', 'poience-images/kitchen-cabinets-and-appliances', 'Kitchen with a refrigerator, microwave and white cabinets outdoor unit and potted plants'],
    ['Carpentry', 'Wardrobes, cabinets, doors, windows, fittings and furniture repairs.', 'poience-images/kitchen-with-wooden-cabinets', 'Wooden kitchen cabinets in an apartment']
  ];
  const catHtml = `<div class="cards reveal">${cats.map(c => `<a class="card-split" href="${enq('property-maintenance', '&category=' + encodeURIComponent(c[0]))}" data-track="maintenance-${c[0].toLowerCase().replace(/[^a-z]+/g, '-')}">${c[2] ? `<picture>${picture(c[2], c[3], { sizes: '(max-width: 700px) 100vw, 25vw' })}</picture>` : '<span class="cat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3 5 13h6l-1 8 8-10h-6l1-8Z"/></svg></span>'}<div><span class="card-title" style="display:block">${c[0]}</span><span class="muted" style="display:block;margin-bottom:14px">${c[1]}</span><span class="go">Request ${c[0].toLowerCase()} <span aria-hidden="true">→</span></span></div></a>`).join('')}</div>`;
  const s = {
    file: 'property-maintenance.html', name: 'Property Maintenance', type: 'property-maintenance', title: 'Property Maintenance Services in Chennai | POIENCE',
    desc: 'Painting, deep cleaning, electrical, plumbing, civil work, AC servicing, carpentry and appliance maintenance for rental properties, coordinated in Chennai.',
    eyebrow: 'Property Maintenance', h1: 'One property. Multiple maintenance needs. <em>One point of coordination.</em>',
    lead: 'POIENCE coordinates property maintenance through a network of professionals to help keep properties functional and ready for occupancy.',
    strip: [['home', 'Painting and cleaning', 'Fresh walls, spotless rooms'], ['key', 'Electrical and plumbing', 'Repairs and fittings'], ['doc', 'Civil work and carpentry', 'Tiles, plaster, wardrobes'], ['check', 'Appliances and AC', 'Servicing and installation']],
    img: 'poience-images/property-maintenance-plumber-repair-banner', imgalt: 'A POIENCE plumber repairing a kitchen sink pipe while the owners watch', cta: 'Request Property Maintenance',
    what_h: 'Maintenance for owners and tenants.', what: 'Owners can request cleaning, painting, repairs and other work to prepare vacant properties for rental, and tenants can raise maintenance requests for the property they live in.',
    who: ['Owners preparing a vacant property for rent', 'Tenants with a plumbing, electrical, cleaning, painting or appliance issue', 'Owners who want one team to coordinate several repairs'],
    incl_h: 'Maintenance categories.', inclHtml: catHtml,
    steps_h: 'From request <em>to completed work.</em>',
    steps: [['Submit request'], ['Describe the issue'], ['Assessment'], ['Cost estimate', 'An estimate is communicated before work is authorised.'], ['Service scheduling'], ['Work completion']],
    recv_h: 'Work coordinated <em>from start to finish.</em>', recv: ['An assessment of the issue', 'A cost estimate before work is authorised', 'Scheduling of the right professional', 'Coordination until the work is completed'],
    need: ['Your name, mobile number and preferred contact method', 'Property location and apartment or building name', 'The type of work required and a description of the issue', 'Preferred service date'],
    pricing: 'Pricing depends on the nature of the issue, materials required, labour and scope of work. An estimate will be communicated before work is authorised.',
    faq: FAQ.maintenance, ctaTitle: 'Need something <em>fixed or refreshed?</em>'
  };
  return servicePage(s);
}

/* ---------- other pages ---------- */
function forOwners() {
  const opts = [
    ['I want to rent my property', 'Find suitable tenants through structured property marketing, enquiries, visits and onboarding.', 'Register My Property', enq('owner-registration'), 'rental-management.html', 'Rental Management'],
    ['I want to know my property\'s rental value', 'Get a market-based assessment of expected rent and estimated rental timeline.', 'Assess My Property', enq('property-assessment'), 'property-assessment.html', 'Property Assessment'],
    ['I want someone to manage my property', 'Get assistance with rental operations, tenant coordination, maintenance and property-related follow-ups.', 'Request Property Management', enq('property-management'), 'property-management.html', 'Property Management'],
    ['I need to inspect my property', 'Get a detailed exit valuation report identifying property condition, damages and repair requirements.', 'Book an Exit Valuation', enq('exit-valuation'), 'exit-valuation.html', 'Exit Valuation'],
    ['I need property maintenance', 'Coordinate painting, cleaning, electrical, plumbing, civil and appliance maintenance.', 'Request Maintenance', enq('property-maintenance'), 'property-maintenance.html', 'Property Maintenance']
  ];
  const icons = ['home', 'search', 'key', 'doc', 'wrench'];
  const optHtml = pathCards(opts.map((o, i) => o.concat(icons[i])), 'owner');
  let body = hero({ qtype: 'owner-registration', strip: [['search', 'Due diligence', 'Owner and tenant checks'], ['key', 'Dedicated manager', 'One point of contact'], ['home', 'Regular visits', 'Updates through agreed channels'], ['doc', 'Bills and invoices', 'Electricity bills and property taxes']], img: 'poience-images/for-owners-property-owner-balcony-banner', alt: 'A property owner on an apartment balcony overlooking the Chennai skyline with a tablet', eyebrow: 'For Owners', h1: 'Own a property? <em>Let\'s make managing it easier.</em>',
    lead: 'Whether you plan to rent out a vacant apartment, evaluate your property\'s rental potential or get help managing an occupied property, POIENCE supports you throughout the rental lifecycle.',
    buttons: [['Register My Property', enq('owner-registration'), 'cta-owner-hero'], ['Assess My Property', enq('property-assessment')]] });
  body += section(`${head2('Choose what you need', 'Five ways POIENCE <em>supports owners.</em>', '', true)}${optHtml}`);
  body += section(`${head2('Owner benefits', 'What we take <em>off your plate.</em>')}${pillars([['Due diligence', 'Owner and tenant due diligence as part of tenant onboarding.'], ['A dedicated property manager', 'Regular property visits and updates through agreed channels.'], ['Bills and invoices', 'Coordination of bills and invoices, including electricity bills and property taxes.']])}`, 'sand-2');
  body += steps(HOW5, 'Five steps, <em>from enquiry to action.</em>', 'How POIENCE works');
  body += feature({ cls: 'sand-2', img: 'poience-images/living-dining-area-wide-view', alt: 'Furnished living and dining area in a Chennai apartment', flip: true, eyebrow: 'Property photographs', h2: 'See available properties <em>on Instagram.</em>', body: `<div class="btn-row">${btn('View Properties on Instagram', C.INSTAGRAM, 'navy', 'instagram-owners')}</div>` });
  body += faq(FAQ.owners, 'fo');
  return { file: 'for-owners.html', title: 'Rental Property Management for Owners | POIENCE Chennai', desc: 'Rent, assess, manage, inspect and maintain your property. POIENCE supports Chennai owners with tenant sourcing, due diligence and dedicated managers.', h1text: 'For Owners', body, cta: { title: 'Your property needs attention. <em>We make it easier.</em>', buttons: [['Register My Property', enq('owner-registration')], ['Contact POIENCE', 'contact.html']] }, og: 'assets/img/og-image.jpg' };
}
function forTenants() {
  const rows = [
    ['I\'m looking for a home', 'Tell us your location, budget and preferred configuration. Our team can help identify suitable available properties.', 'Submit My Home Requirement', enq('tenant-home')],
    ['I\'m planning to vacate', 'Inform POIENCE about your notice period and let us coordinate the transition process.', 'Register My Notice Period', enq('notice-period')],
    ['I want to earn while exiting', 'Participate in the tenant referral programme and earn eligible incentives through successful referrals.', 'Join the Referral Programme', enq('earn-while-you-exit')],
    ['I have a maintenance issue', 'Get assistance with plumbing, electrical, cleaning, painting and appliance maintenance.', 'Raise a Maintenance Request', enq('property-maintenance', '&role=tenant')],
    ['I need an exit valuation', 'Get a detailed report on property condition, damages and repair requirements.', 'Book My Exit Valuation', enq('exit-valuation', '&role=tenant')]
  ];
  let body = hero({ qtype: 'tenant-home', strip: [['home', 'Find a home', 'Share your budget and area'], ['key', 'Notice period', 'We coordinate your exit'], ['check', 'Maintenance help', 'Plumbing, electrical and more'], ['doc', 'Exit valuation', 'A clear condition report']], img: 'poience-images/for-tenants-couple-finding-rental-home-banner', alt: 'A couple on a blue sofa searching for a rental home on a laptop', eyebrow: 'For Tenants', h1: 'Renting a home? <em>We\'re here beyond the keys.</em>',
    lead: 'Your rental journey involves more than finding a property. POIENCE helps tenants find homes, access maintenance services and manage their rental transitions.',
    buttons: [['Submit My Home Requirement', enq('tenant-home'), 'cta-tenant-hero'], ['Register My Notice Period', enq('notice-period')]] });
  const tAbout = [null, ['earn-while-you-exit.html', 'Earn While You Exit'], ['earn-while-you-exit.html', 'Earn While You Exit'], ['property-maintenance.html', 'Property Maintenance'], ['exit-valuation.html', 'Exit Valuation']];
  const tIcons = ['home', 'key', 'check', 'wrench', 'doc'];
  body += section(`${head2('Choose what you need', 'Five ways POIENCE <em>supports tenants.</em>', '', true)}${pathCards(rows.map((r, i) => [r[0], r[1], r[2], r[3], tAbout[i] ? tAbout[i][0] : '', tAbout[i] ? tAbout[i][1] : '', tIcons[i]]), 'tenant')}`);
  body += feature({ cls: 'sand-2', img: 'poience-images/kitchen-breakfast-counter', alt: 'Apartment kitchen with a breakfast counter and three white stools', eyebrow: 'Finding a home', h2: 'Tell us what you are <em>looking for.</em>',
    body: `<p class="lead" style="margin-top:20px">Share your preferred location, budget and configuration, and your furnishing, move-in date and parking needs. You do not need to create an account.</p><div class="btn-row" style="margin-top:28px">${btn('Submit My Home Requirement', enq('tenant-home'), 'navy')} ${btn('View Properties on Instagram', C.INSTAGRAM, 'ghost', 'instagram-tenants')}</div>` });
  body += feature({ flip: true, img: 'poience-images/bedroom-with-city-view', alt: 'Apartment bedroom with a bed and a window with a city view', eyebrow: 'Moving out', h2: 'Leave well, <em>and earn while you do.</em>',
    body: `<p class="lead" style="margin-top:20px">Inform us about your notice period and we will coordinate with the owner, handle prospective tenant enquiries and arrange visits. Eligible tenants can earn referral incentives after a successful rental.</p><div class="btn-row" style="margin-top:28px">${btn('Learn about Earn While You Exit', 'earn-while-you-exit.html', 'navy')}</div>` });
  body += steps(HOW5, 'Five steps, <em>from enquiry to action.</em>', 'How POIENCE works');
  body += faq(FAQ.tenants, 'ft');
  return { file: 'for-tenants.html', title: 'Rental Homes & Tenant Support | POIENCE Chennai', desc: 'Find a rental home, register your notice period, earn referral incentives, raise a maintenance request or book an exit valuation with POIENCE in Chennai.', h1text: 'For Tenants', body, cta: { title: 'Renting a home? <em>We\'re here beyond the keys.</em>', buttons: [['Submit My Home Requirement', enq('tenant-home')], ['Contact POIENCE', 'contact.html']] }, og: 'assets/img/og-image.jpg' };
}
function services() {
  const items = pagesSvc.map(p => [p.name, p.lead.replace(/<[^>]+>/g, ''), p.file, p.cta, enq(p.type)]);
  items.splice(5, 0, null);
  const list = [['Rental Management', 'Tenant sourcing, owner and tenant due diligence, onboarding and rent handling when required.', 'rental-management.html', 'Register My Property', enq('owner-registration')],
    ['Property Management', 'A dedicated property manager, regular visits, bills and invoices, tenant coordination and maintenance.', 'property-management.html', 'Request Property Management', enq('property-management')],
    ['Property Assessment', 'Estimated rent, comparable market information and the estimated time to find a tenant.', 'property-assessment.html', 'Get My Property Assessed', enq('property-assessment')],
    ['Earn While You Exit', 'Register your notice period and earn eligible referral incentives on successful rentals.', 'earn-while-you-exit.html', 'Register My Notice Period', enq('earn-while-you-exit')],
    ['Exit Valuation', 'A structured condition report for handover with photographs and estimated restoration costs.', 'exit-valuation.html', 'Book My Exit Valuation', enq('exit-valuation')],
    ['Property Maintenance', 'Painting, cleaning, electrical, plumbing, civil work, AC servicing, carpentry and appliances.', 'property-maintenance.html', 'Request Maintenance', enq('property-maintenance')]];
  let body = hero({ qtype: 'general-enquiry', strip: [['key', 'Rental management', 'Tenant sourcing and onboarding'], ['home', 'Property management', 'Visits, bills and follow-ups'], ['search', 'Assessment and exit', 'Rent estimate, condition report'], ['check', 'Maintenance', 'Painting, plumbing, electrical']], img: 'poience-images/spacious-living-room-tv-wall', alt: 'Spacious apartment living room with a sofa and a wall-mounted TV', eyebrow: 'Services', h1: 'From the first tenant <em>to the last inspection.</em>',
    lead: 'POIENCE brings property-related requirements together through one connected ecosystem, from assessment and tenant sourcing to exit valuation, maintenance and restoration.',
    buttons: [['Tell Us What You Need', enq('general-enquiry'), 'cta-services-hero'], ['Contact POIENCE', 'contact.html']] });
  const tileImg = { 'rental-management.html': ['poience-images/living-room-green-sofa', 'Apartment living room with a green sofa'], 'property-management.html': ['poience-images/living-room-yellow-walls-recliner', 'Furnished living room with a recliner sofa'], 'property-assessment.html': ['poience-images/bright-hallway-tiled-floor', 'Empty apartment hallway with a tiled floor'], 'earn-while-you-exit.html': ['poience-images/bedroom-turquoise-floral-bedding', 'Apartment bedroom with a double bed'], 'exit-valuation.html': ['poience-images/bedroom-with-built-in-wardrobe', 'Vacant room with a built-in wardrobe'], 'property-maintenance.html': ['poience-images/blue-kitchen-interior', 'Apartment kitchen with tiled backsplash'] };
  body += section(`${head2('Six services', 'Choose the solution <em>that fits.</em>', 'Each service has its own page explaining what is included, how it works and what you receive.', true)}<div class="tiles reveal">${list.map((x, i) => `<a class="tile" href="${x[2]}" data-track="svc-${i}"><picture>${picture(tileImg[x[2]][0], tileImg[x[2]][1], { sizes: '(max-width: 700px) 92vw, 30vw' })}</picture><span class="tile__body"><span class="tile__n">${String(i + 1).padStart(2, '0')}</span><span class="tile__t">${x[0]}</span><span class="tile__p">${x[1]}</span><span class="go">Explore <span aria-hidden="true">→</span></span></span></a>`).join('')}</div>`);
  body += steps(HOW5, 'How POIENCE <em>works.</em>');
  body += faq(FAQ.general, 'fs');
  return { file: 'services.html', title: 'Property Management & Maintenance Services | POIENCE', desc: 'Six property services in Chennai: rental management, property management, property assessment, Earn While You Exit, exit valuation and property maintenance.', h1text: 'Services', body, cta: { title: 'Not sure which service you need? <em>Tell us.</em>', buttons: [['Tell Us What You Need', enq('general-enquiry')], ['Contact POIENCE', 'contact.html']] }, og: 'assets/img/og-image.jpg' };
}
function products() {
  const cats = [
    ['Furniture', 'Furniture for your home.'], ['Home Appliances', 'Home appliances for everyday use.'], ['Kitchen Essentials', 'Kitchen essentials for your property.'], ['Home Accessories', 'Accessories to finish a home.'],
    ['Pre-Owned Furniture', 'Pre-owned furniture, including from tenants who are moving out.'], ['Pre-Owned Appliances', 'Pre-owned home appliances.'], ['Local Services', 'Local service professionals for property needs.']
  ];
  let body = hero({ qtype: 'product-enquiry', strip: [['home', 'Furniture', 'New and pre-owned'], ['key', 'Home appliances', 'For everyday use'], ['doc', 'Kitchen essentials', 'And home accessories'], ['check', 'Local services', 'Trusted professionals']], img: 'poience-images/products-furnished-living-room-green-sofa-banner', alt: 'Furnished living room with a green sofa, a cane chair and a wooden TV unit', eyebrow: 'Products & Marketplace', h1: 'Discover products <em>for your home.</em>',
    lead: 'Explore furniture, home appliances, kitchen essentials, home accessories, pre-owned products and local services through the POIENCE marketplace.',
    buttons: [['Enquire About a Product', enq('product-enquiry'), 'cta-products-hero'], ['Join the POIENCE Network', enq('provider-registration')]] });
  body += section(`${head2('Product categories', 'Everything your property <em>needs.</em>', 'The marketplace is a product discovery and enquiry experience. Tell us what you are looking for and the POIENCE team will follow up.')}<div class="cards cards--cat reveal">${cats.map((c, i) => `<a class="card-dark dark" href="${enq('product-enquiry', '&category=' + encodeURIComponent(c[0]))}" data-track="product-${i}"><span class="eyebrow" style="color:var(--copper);margin:0">${String(i + 1).padStart(2, '0')}</span><span class="card-title" style="display:block">${c[0]}</span><span class="muted" style="display:block;margin-bottom:18px">${c[1]}</span><span class="go">Enquire now <span aria-hidden="true">→</span></span></a>`).join('')}</div>`);
  body += feature({ cls: 'sand-2', img: 'poience-images/living-room-tv-unit', alt: 'Living room with a TV unit and a washing machine', flip: true, eyebrow: 'Service professionals', h2: 'Are you a service <em>professional?</em>',
    body: `<p class="lead" style="margin-top:20px">Join the POIENCE network to be considered for property maintenance work in Chennai.</p><div class="btn-row" style="margin-top:28px">${btn('Join the POIENCE Network', enq('provider-registration'), 'navy')}</div>` });
  body += faq([FAQ.tenants[2], ['Can I buy products online on this website?', 'The marketplace is currently a product discovery and enquiry experience. Submit an enquiry and our team will follow up. Checkout and online payments are not available.'], FAQ.general[4]], 'fp');
  return { file: 'products.html', title: 'Home Products & Property Essentials | POIENCE', desc: 'Furniture, home appliances, kitchen essentials, accessories, pre-owned products and local services. Send a product enquiry to the POIENCE team.', h1text: 'Products', body, cta: { title: 'Looking for something <em>for your property?</em>', buttons: [['Enquire Now', enq('product-enquiry')], ['Contact POIENCE', 'contact.html']] }, og: 'assets/img/og-image.jpg' };
}
function about() {
  let body = hero({ qtype: null, strip: [['home', '100+ properties', 'worked with in Chennai'], ['key', '10+ years', 'of industry experience'], ['search', 'Due diligence', 'On owners and tenants'], ['check', 'Dedicated managers', 'Regular property visits']], img: 'poience-images/vibrant-cityscape-green-fields-view', alt: 'Aerial view of a green neighbourhood and city skyline under a blue sky', eyebrow: 'About POIENCE', h1: 'Simplifying how properties are <em>rented, managed and maintained.</em>',
    lead: 'POIENCE is a technology-driven property management company based in Chennai, Tamil Nadu.', buttons: [['Contact POIENCE', 'contact.html'], ['View Properties on Instagram', C.INSTAGRAM, 'ig']] });
  body += section(`<div class="split split--start"><div class="reveal"><span class="eyebrow">Who we are</span><h2 class="h2">One connected ecosystem <em>for every property.</em></h2></div><div class="reveal" data-delay="1"><p class="lead">We connect property owners, tenants and service professionals through an integrated ecosystem that supports property requirements throughout the rental lifecycle.</p><p class="muted" style="margin-top:20px">POIENCE helps property owners assess, rent, manage and maintain their properties. We help tenants find homes, manage their rental transitions and access essential property services.</p></div></div>`);
  body += section(`<dl class="stats reveal"><div class="stat"><dt>100+</dt><dd>properties worked with</dd></div><div class="stat"><dt>10+</dt><dd>years of industry experience</dd></div><div class="stat"><dt>Chennai</dt><dd>our current focus, with plans to expand</dd></div></dl>`, 'sand-2');
  body += section(`${head2('How we work', 'Owner first. <em>Property always.</em>')}${pillars([['Due diligence', 'Owner and tenant due diligence as part of onboarding.'], ['People you can reach', 'Dedicated property managers and regular property visits.'], ['Clear paperwork', 'Bills and invoices, with rent handled when required.']])}`);
  body += feature({ cls: 'sand-2', img: 'poience-images/coastal-apartment-city-view', alt: 'City and coastline seen from a high floor of an apartment', flip: true, eyebrow: 'Our principle', h2: 'POIENCE is the company. <em>The website is the entry point.</em>',
    body: `<p class="lead" style="margin-top:20px">Property management is the core business, and individual services are the solutions. Property ownership and renting involve more than finding a tenant or collecting rent. They require continuous attention, coordination and access to reliable services.</p><div class="btn-row" style="margin-top:28px">${btn('Explore Services', 'services.html', 'navy')}</div>` });
  body += faq(FAQ.general, 'fa');
  return { file: 'about.html', title: 'About POIENCE | Property Management Company in Chennai', desc: 'POIENCE is a technology-driven property management company in Chennai with 100+ properties worked with and over a decade of industry experience.', h1text: 'About Us', body, cta: { title: 'Your Property. Every Need. <em>One Place.</em>', buttons: [['Contact POIENCE', 'contact.html'], ['Explore Services', 'services.html']] }, og: 'assets/img/og-image.jpg' };
}
function linkRows(items) {
  return '<ul class="lrows">' + items.map(i => '<li><a class="lrow" href="' + i.href + '"' + (i.track ? ' data-track="' + i.track + '"' : '') + '><span class="lrow__t"><span class="lrow__e">' + i.eyebrow + '</span><strong>' + i.title + '</strong><span class="lrow__d">' + i.text + '</span></span><span class="lrow__go">' + i.cta + ' <span aria-hidden="true">→</span></span></a></li>').join('') + '</ul>';
}
function contact() {
  let body = plainHero({ eyebrow: 'Contact & Support', h1: 'How can POIENCE <em>help you today?</em>', lead: 'New enquiry or existing customer support, send it here once and the right POIENCE team will get back to you.' });
  body += enquiryBlock();
  return { file: 'contact.html', title: 'Contact & Support | POIENCE Chennai', desc: 'Contact POIENCE in Chennai by phone, WhatsApp or one enquiry form. New enquiries and existing owner or tenant support are handled in one place.', h1text: 'Contact', body, cta: null, scripts: ['assets/js/enquiry.js'] };
}

/* ---------- enquiry form ---------- */
const TYPES = [
  // id, label, relationship, group
  ['owner-registration', 'Rent my property (owner registration)', 'new', 'Property owners'],
  ['property-assessment', 'Property assessment', 'new', 'Property owners'],
  ['property-management', 'Property management', 'new', 'Property owners'],
  ['tenant-home', 'Find a rental home', 'new', 'Tenants'],
  ['notice-period', 'Register my notice period', 'new', 'Tenants'],
  ['earn-while-you-exit', 'Earn While You Exit (referral programme)', 'new', 'Tenants'],
  ['exit-valuation', 'Exit valuation', 'new', 'Owners and tenants'],
  ['property-maintenance', 'Property maintenance', 'new', 'Owners and tenants'],
  ['product-enquiry', 'Product enquiry', 'new', 'Other'],
  ['provider-registration', 'Service provider registration', 'new', 'Other'],
  ['business-partnership', 'Business partnership', 'new', 'Other'],
  ['general-enquiry', 'General enquiry', 'new', 'Other'],
  ['support-owner', 'Existing owner support', 'existing', 'Existing customers'],
  ['support-tenant', 'Existing tenant support', 'existing', 'Existing customers']
];
const sel = (name, label, opts, o) => { o = o || {}; return `<label class="field${o.full ? ' full' : ''}"${o.for ? ` data-for="${o.for}"` : ''}>${label}${o.req ? ' *' : ''}<select name="${name}"${o.req ? ' required' : ''}><option value="">${o.ph || 'Select'}</option>${opts.map(x => `<option>${x}</option>`).join('')}</select></label>`; };
const inp = (name, label, o) => { o = o || {}; return `<label class="field${o.full ? ' full' : ''}"${o.for ? ` data-for="${o.for}"` : ''}>${label}${o.req ? ' *' : ''}<input name="${name}" type="${o.type || 'text'}"${o.req ? ' required' : ''}${o.ac ? ` autocomplete="${o.ac}"` : ''}${o.im ? ` inputmode="${o.im}"` : ''}${o.ph ? ` placeholder="${o.ph}"` : ''}${o.max ? ` maxlength="${o.max}"` : ' maxlength="120"'}></label>`; };
const txt = (name, label, o) => { o = o || {}; return `<label class="field full"${o.for ? ` data-for="${o.for}"` : ''}>${label}${o.req ? ' *' : ''}<textarea name="${name}" rows="4"${o.req ? ' required' : ''} maxlength="1500"></textarea></label>`; };
const ALL = TYPES.map(t => t[0]).join(' ');
const PROPT = 'owner-registration property-assessment property-management exit-valuation property-maintenance';
const PROPDET = 'owner-registration property-assessment property-management';
function enquiryBlock() {
  const f = [];
  f.push(`<fieldset class="chips full"><legend>Are you new to POIENCE?</legend><input type="radio" id="rel-new" name="relationship" value="New customer" checked><label for="rel-new">New enquiry</label><input type="radio" id="rel-ex" name="relationship" value="Existing customer"><label for="rel-ex">Existing customer support</label></fieldset>`);
  const groups = {};
  TYPES.forEach(t => { (groups[t[3]] = groups[t[3]] || []).push(t); });
  f.push(`<label class="field full">What do you need? *<select name="type" required><option value="">Select</option>${Object.keys(groups).map(g => `<optgroup label="${g}" data-rel="${groups[g][0][2]}">${groups[g].map(t => `<option value="${t[0]}" data-rel="${t[2]}">${t[1]}</option>`).join('')}</optgroup>`).join('')}</select></label>`);
  f.push(sel('role', 'I am a', ['Property owner', 'Tenant', 'Other'], { for: 'exit-valuation property-maintenance', ph: 'Select', req: true }));
  f.push(inp('name', 'Full name', { req: true, ac: 'name', full: true }));
  f.push(inp('mobile', 'Mobile number', { req: true, type: 'tel', ac: 'tel', im: 'tel', max: 20 }));
  f.push(inp('email', 'Email address (optional)', { type: 'email', ac: 'email' }));
  f.push(sel('contact_method', 'Preferred contact method', ['Call', 'WhatsApp', 'Email'], { ph: 'No preference' }));
  f.push(inp('contact_time', 'Preferred date / time for contact', { max: 80 }));
  /* property details */
  f.push(inp('location', 'Property location / locality', { req: true, for: PROPT + ' support-owner support-tenant', ph: 'e.g. Sholinganallur, OMR' }));
  f.push(inp('building', 'Apartment / building name', { for: PROPT + ' support-owner support-tenant notice-period earn-while-you-exit' }));
  f.push(sel('property_type', 'Property type', ['Apartment', 'Independent house', 'Commercial', 'Other'], { for: PROPDET }));
  f.push(sel('configuration', 'Configuration', ['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Other'], { for: PROPDET + ' tenant-home' }));
  f.push(sel('furnishing', 'Furnishing', ['Furnished', 'Semi-furnished', 'Unfurnished'], { for: PROPDET + ' tenant-home' }));
  f.push(sel('property_status', 'Property status', ['Vacant', 'Occupied', 'Available soon'], { for: PROPDET }));
  f.push(inp('expected_rent', 'Expected monthly rent', { for: 'owner-registration property-assessment', ph: 'e.g. 20000', im: 'numeric', max: 20 }));
  f.push(inp('available_date', 'Expected availability date', { type: 'date', for: 'owner-registration' }));
  /* tenant home search */
  f.push(inp('pref_location', 'Preferred location', { req: true, for: 'tenant-home' }));
  f.push(inp('budget', 'Monthly budget', { for: 'tenant-home', im: 'numeric', max: 20 }));
  f.push(inp('movein_date', 'Expected move-in date', { type: 'date', for: 'tenant-home' }));
  f.push(sel('parking', 'Parking requirement', ['Two-wheeler', 'Car', 'Both', 'Not required'], { for: 'tenant-home' }));
  /* notice period */
  f.push(inp('current_address', 'Current property address', { req: true, for: 'notice-period earn-while-you-exit', full: true }));
  f.push(inp('moveout_date', 'Expected move-out date', { req: true, type: 'date', for: 'notice-period earn-while-you-exit' }));
  f.push(inp('owner_details', 'Owner or property manager details (if available)', { for: 'notice-period earn-while-you-exit' }));
  /* maintenance / exit valuation */
  f.push(sel('maint_category', 'Type of work', ['Painting', 'Cleaning', 'Electrical', 'Plumbing', 'Civil work', 'Appliances and AC', 'Carpentry', 'Other'], { for: 'property-maintenance', req: true }));
  f.push(inp('service_date', 'Preferred service date', { type: 'date', for: 'property-maintenance' }));
  f.push(inp('inspection_date', 'Preferred inspection date', { type: 'date', for: 'exit-valuation' }));
  /* product / provider / support */
  f.push(sel('product_category', 'Product category', ['Furniture', 'Home Appliances', 'Kitchen Essentials', 'Home Accessories', 'Pre-Owned Furniture', 'Pre-Owned Appliances', 'Local Services'], { for: 'product-enquiry' }));
  f.push(inp('service_category', 'Your service or trade', { for: 'provider-registration', ph: 'e.g. plumbing, electrical, painting' }));
  f.push(sel('issue_category', 'What is this about?', ['Maintenance', 'Rent or payments', 'Complaint', 'Property update', 'Other'], { for: 'support-owner support-tenant', req: true }));
  f.push(txt('message', 'Briefly describe what you need', { req: true, for: ALL }));
  f.push(`<p class="field-help full" data-for="property-maintenance exit-valuation support-owner support-tenant">Photographs help us understand the issue. Our team will let you know how to share them when they contact you.</p>`);
  f.push(`<div class="hp" aria-hidden="true"><label>Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label></div>`);
  f.push(`<label class="consent full"><input type="checkbox" name="consent" required><span>I confirm that the information provided is accurate and consent to POIENCE contacting me about this enquiry and processing the information for the purpose of responding to my request. See the <a href="privacy.html">Privacy Policy</a>. *</span></label>`);
  f.push(`<button class="btn btn--navy full" type="submit" data-track="enquiry-submit"><span class="btn__label">Send Enquiry</span> <span class="arrow" aria-hidden="true">→</span></button>`);
  f.push(`<p class="form__status full" role="status" aria-live="polite" tabindex="-1" hidden></p>`);
  const form = `<form class="form form--enquiry" data-enquiry novalidate>${f.join('\n')}</form>`;
  const block = section(`<div id="enquiry-form" class="enquiry-wrap"><div class="reveal">${form}</div><aside class="enquiry-aside reveal" data-delay="1"><h2 class="h3">Reach us directly</h2>${ctiles([{ icon: 'phone', label: 'Phone', value: PHONE, href: TEL, track: 'call' }, { icon: 'wa', label: 'WhatsApp', value: PHONE, href: WA, ext: true, track: 'whatsapp' }, { icon: 'ig', label: 'Instagram', value: '@poience', href: C.INSTAGRAM, ext: true, track: 'instagram-contact' }, { icon: 'pin', label: 'Address', value: '151, Kambar St, Annai Indra Nagar Extn, Velachery, Chennai, Tamil Nadu', href: 'https://www.google.com/maps/search/?api=1&query=Poience+pvt+limited+Annai+Indra+Nagar+Extn+Velachery+Chennai', ext: true }, { icon: 'key', label: 'Service area', value: 'Chennai, with OMR as our focus' }])}<h2 class="h3" style="margin-top:30px">What happens next</h2><ol class="enquiry-steps"><li>We receive your enquiry.</li><li>The relevant POIENCE team reviews it.</li><li>We contact you with the next steps and applicable service details.</li></ol></aside></div>`);
  return block;
}
function thanks() {
  const body = `<section class="ph ph--plain ph--thanks"><div class="container"><div class="thanks__tick" aria-hidden="true">${svg('check')}</div><h1 class="display">Thank you. <em>We have your enquiry.</em></h1><p class="lead">The POIENCE team will review your requirement and contact you with the next steps.</p><div class="btn-row">${btn('Back to Home', 'index.html', 'copper')}${btn('View Properties on Instagram', C.INSTAGRAM, 'navy', 'instagram-thanks')}</div></div></section>`;
  return { file: 'thank-you.html', title: 'Thank You | POIENCE', desc: 'Your enquiry has been received by POIENCE. Our team will review your requirement and contact you with the next steps.', h1text: 'Thank you', noindex: true, body, cta: null, scripts: ['assets/js/enquiry.js'] };
}


function privacy() {
  const body = plainHero({ eyebrow: 'Privacy Policy', h1: 'Privacy <em>policy.</em>', lead: 'How POIENCE handles the information you share through this website.' }) +
    section('<div class="prose"><p class="placeholder">[DRAFT: final wording to be approved by POIENCE and reviewed by a legal adviser before launch.]</p>' +
    '<h2>What we collect</h2><p>When you send an enquiry we receive the details you enter: your name, mobile number, optional email address, preferred contact method, the service or requirement you select, and the property or service details you choose to give (for example location, building name, property type, budget or a description of the work). We do not ask you to upload photographs or documents through the website.</p>' +
    '<h2>How we use it</h2><p>We use your details only to respond to your enquiry, to contact you about it, and to provide the service you ask for. If you give an email address we may send an acknowledgement that we have received your enquiry.</p>' +
    '<h2>Where it is stored</h2><p>Enquiries are stored in a private Google Sheet used by the POIENCE team and are emailed to the relevant POIENCE team: new customer enquiries to our enquiries inbox and existing customer support requests to our support inbox. The sheet is not public.</p>' +
    '<h2>Analytics and cookies</h2><p>If analytics is switched on, we use Google Analytics to understand how the website is used (for example which pages and buttons are visited). We do not send your name, phone number or other enquiry details to analytics.</p>' +
    '<h2>Instagram and WhatsApp</h2><p>Links to Instagram, WhatsApp and phone calls take you to those services, which have their own privacy practices.</p>' +
    '<h2>Your choices</h2><p>You can ask us to correct or delete the details you have sent by contacting us using the details on the <a href="contact.html">contact page</a>.</p></div>');
  return { file: 'privacy.html', title: 'Privacy Policy | POIENCE', desc: 'How POIENCE collects, uses and stores the personal information you share through this website, and the choices you have over your details.', h1text: 'Privacy Policy', body, cta: null };
}

module.exports = {
  pages() { return [privacy(), forOwners(), forTenants(), services(), products(), about(), contact(), ...pagesSvc.map(servicePage), maintenancePage(), thanks()]; },
  redirects: [
    { file: 'faqs.html', to: 'services.html#faqs', title: 'FAQs | POIENCE', label: 'Services and FAQs' },
    { file: 'portfolio.html', to: 'services.html', title: 'Services | POIENCE', label: 'Services' },
    { file: 'enquiry.html', to: 'contact.html', title: 'Contact & Support | POIENCE', label: 'Contact & Support', keepQuery: true },
    { file: 'smart-products.html', to: 'products.html', title: 'Products | POIENCE', label: 'Products' }
  ]
};
