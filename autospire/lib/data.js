/* ---------- 1. CONTACT DETAILS ---------- */
export const BRAND = "Karevo";
export const PHONE = "+971 4 000 0000";
export const TEL = "tel:+97140000000";
export const EMAIL = "support@karevo.ae";
export const ADDRESS = "Dubai, United Arab Emirates";

export const HOURS = [
  { days: "Monday – Friday",          time: "8:00am – 8:00pm" },
  { days: "Saturday",                 time: "9:00am – 6:00pm" },
  { days: "Sunday / Public Holidays", time: "Requests via the app" },
];

/* ---------- 2. LISTS FOR THE DROPDOWNS ---------- */
export const emirates = ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"];
export const vehicles = ["Toyota", "Nissan", "Honda", "Hyundai", "Kia", "Ford", "Chevrolet", "Mitsubishi", "Mazda", "Lexus", "BMW", "Mercedes-Benz", "Audi", "Land Rover", "Porsche", "Other"];

/* ---------- 3. SERVICES ---------- */
export const services = [
  {
    id: "general", title: "General Servicing", icon: "servicing",
    long: "Keep your car running right with transparent, itemised servicing quotes from trade-licensed UAE garages. Compare up to five offers by price, warranty and rating, then book the garage visit, mobile van or valet pickup that suits you. Packages from AED 299.",
    points: ["Minor and major services", "Oil and filter changes", "Scheduled logbook servicing", "Itemised OEM and aftermarket parts"],
  },
  {
    id: "mechanical", title: "Mechanical Repair", icon: "repairs",
    long: "Bigger jobs need clearer answers. Describe the symptoms, attach photos or video, and verified workshops send detailed parts and labour quotations so you can choose with confidence. Every repair is priced as a custom quote.",
    points: ["Engine rebuild", "Transmission", "Suspension", "Cooling and exhaust"],
  },
  {
    id: "brakes", title: "Brake Service", icon: "brakes",
    long: "Stay safe on the road with quick, reliable brake care. From pad replacement and disc skimming to brake fluid changes and caliper repair, our providers cover all major brands. Brake work from AED 190.",
    points: ["Pad replacement", "Disc skimming", "Brake fluid change", "Caliper repair"],
  },
  {
    id: "tyres", title: "Tyres & Alignment", icon: "tyres",
    long: "Mobile tyre vans come to your location to fit and balance new tyres, repair punctures and set up laser wheel alignment, so you are back on the road without a workshop visit.",
    points: ["Mobile tyre van and fitting", "Wheel balancing", "Laser alignment", "Puncture repair"],
  },
  {
    id: "diagnostics", title: "Diagnostics & Electrical", icon: "diagnostics",
    long: "Warning light on? Providers run full diagnostics and send you a comprehensive report, so you know exactly what is wrong before approving any work. Ideal before buying a used car, too.",
    points: ["OBD-II scan", "Check engine light", "Sensor faults", "Pre-purchase check"],
  },
  {
    id: "battery", title: "Battery Service", icon: "battery",
    long: "Dead battery in the UAE heat? Mobile technicians arrive within about 30 minutes to test, jump-start or replace your battery on site, any time of day, with an 18-month warranty.",
    points: ["On-site battery testing", "24/7 jump-start", "Mobile battery replacement", "18-month warranty"],
  },
  {
    id: "ac", title: "AC & Climate Control", icon: "ac",
    long: "Weak air-con in the summer heat? AC specialists restore cold air fast with gas refills, leak testing and compressor repair, plus cabin deodorising for a fresher drive. AC services from AED 150.",
    points: ["AC gas refill", "Leak testing", "Compressor repair", "Cabin deodorising"],
  },
  {
    id: "body", title: "Body & Paint", icon: "body",
    long: "Restore your car's finish with smart dent repair, scratch touch-up, bumper respray and oven-baked paintwork, with help on accident claims from start to finish.",
    points: ["Smart dent repair", "Scratch touch-up", "Bumper respray", "Accident claim support"],
  },
  {
    id: "rta", title: "RTA Pre-Inspection", icon: "rta",
    long: "Get your car ready for its RTA test. Provider-led pre-checks catch defects early and rectify them, and your car is escorted through the testing bay with pickup and delivery available.",
    points: ["RTA pre-check checklist", "Defect rectification", "Testing bay escort", "Pickup and delivery"],
  },
  {
    id: "wash", title: "Car Wash and Detailing", icon: "car",
    long: "Keep your car spotless inside and out against UAE dust and heat. Book an exterior foam wash, deep interior vacuum, steam sanitisation or full detailing at a verified bay or right at your doorstep. Packages from AED 65.",
    points: ["Exterior snow-foam wash", "Deep interior vacuum & wipe-down", "Steam & AC vent sanitisation", "Doorstep mobile wash available"],
  },
  {
    id: "breakdown", title: "Emergency Breakdown Assistance", icon: "breakdown",
    long: "Stranded on the road? Our 24/7 breakdown service gets you moving again with on-site jump-starts, tyre changes, fuel delivery and towing to a nearby garage.",
    points: ["24/7 roadside assistance", "On-site jump-starts", "Tyre changes & fuel delivery", "Towing to a nearby garage"],
  },
];

/* ---------- 4. GARAGES ---------- */
export const garages = [
  { id: 1, name: "AutoPro Garage", premium: true, rating: 4.8, reviews: "2.4k", area: "Dubai Marina", emirate: "Dubai", from: 199,
    address: "Dubai Marina, Dubai", hours: "Open daily 8am to 8pm",
    about: "Full-service workshop covering routine servicing, brakes, AC and diagnostics for all major brands, with itemised quotes and a written warranty.",
    offers: ["General Servicing", "Brake Service", "AC & Climate Control", "Diagnostics & Electrical", "Car Wash and Detailing"],
    distanceKm: 2.5, nextSlot: "Today 5:00 PM", warranty: "12 months", collection: true, completion: "2 hours", jobs: 1840,
    brands: ["BMW", "Mercedes-Benz", "Audi", "Toyota", "Lexus"], specialities: ["European cars", "Brakes", "AC"],
    included: ["Oil & filter change", "Multi-point inspection", "Fluid top-up"] },
  { id: 2, name: "Elite Auto Care", rating: 4.7, reviews: "1.8k", area: "Al Quoz", emirate: "Dubai", from: 179,
    address: "Al Quoz Industrial Area, Dubai", hours: "Open Mon to Sat 8am to 7pm",
    about: "Trade-licensed Al Quoz workshop known for fast turnaround on mechanical repairs, tyres and pre-purchase checks.",
    offers: ["Mechanical Repair", "Tyres & Alignment", "Diagnostics & Electrical", "General Servicing", "Car Wash and Detailing"],
    distanceKm: 4.1, nextSlot: "Today 6:30 PM", warranty: "6 months", collection: false, completion: "3 hours", jobs: 1320,
    brands: ["Toyota", "Nissan", "Honda", "Hyundai"], specialities: ["Japanese cars", "Mechanical repair", "Tyres"],
    included: ["Oil & filter change", "Tyre rotation", "Brake check"] },
  { id: 3, name: "SpeedFit Garage", rating: 4.8, reviews: "1.1k", area: "Business Bay", emirate: "Dubai", from: 189,
    address: "Business Bay, Dubai", hours: "Open daily 9am to 8pm",
    about: "Mobile and in-garage service with doorstep pickup and delivery, specialising in batteries, tyres and quick servicing.",
    offers: ["Battery Service", "Tyres & Alignment", "General Servicing", "RTA Pre-Inspection", "Car Wash and Detailing"],
    distanceKm: 5.8, nextSlot: "Tomorrow 9:00 AM", warranty: "12 months", collection: true, completion: "2-3 hours", jobs: 960,
    brands: ["BMW", "Audi", "Porsche", "Toyota"], specialities: ["Batteries", "Quick service", "Mobile van"],
    included: ["Oil & filter change", "Battery test", "Tyre pressure check"] },
  { id: 4, name: "Prime Motors Workshop", rating: 4.6, reviews: "980", area: "Industrial Area", emirate: "Sharjah", from: 169,
    address: "Industrial Area, Sharjah", hours: "Open Mon to Sat 8am to 7pm",
    about: "Experienced Sharjah workshop for engine, transmission and suspension work, with photo updates during every job.",
    offers: ["Mechanical Repair", "Brake Service", "Body & Paint", "General Servicing", "Car Wash and Detailing"],
    distanceKm: 18, nextSlot: "Tomorrow 10:00 AM", warranty: "6 months", collection: false, completion: "4 hours", jobs: 720,
    brands: ["Nissan", "Mitsubishi", "Ford", "Chevrolet"], specialities: ["Engine & gearbox", "Suspension"],
    included: ["Oil & filter change", "Suspension check", "Photo updates"] },
  { id: 5, name: "Gulf Wheels Service", rating: 4.9, reviews: "3.1k", area: "Mussafah", emirate: "Abu Dhabi", from: 209,
    address: "Mussafah, Abu Dhabi", hours: "Open daily 8am to 9pm",
    about: "Large Abu Dhabi service centre with RTA test preparation, bodywork and paint, and certified technicians.",
    offers: ["RTA Pre-Inspection", "Body & Paint", "AC & Climate Control", "Mechanical Repair", "General Servicing", "Car Wash and Detailing"],
    distanceKm: 140, nextSlot: "Today 4:00 PM", warranty: "24 months", collection: true, completion: "1 day", jobs: 3050,
    brands: ["Toyota", "Lexus", "Land Rover", "Mercedes-Benz", "BMW"], specialities: ["RTA tests", "Body & paint", "Luxury cars"],
    included: ["Full inspection", "Oil & filter change", "Free car wash"] },
  { id: 6, name: "Crown Auto Works", rating: 4.7, reviews: "760", area: "Al Jurf", emirate: "Ajman", from: 159,
    address: "Al Jurf, Ajman", hours: "Open Mon to Sat 8am to 6pm",
    about: "Friendly Ajman garage offering affordable servicing, brakes and battery replacement with clear upfront pricing.",
    offers: ["General Servicing", "Brake Service", "Battery Service", "Tyres & Alignment", "Car Wash and Detailing"],
    distanceKm: 38, nextSlot: "Tomorrow 11:30 AM", warranty: "3 months", collection: false, completion: "3 hours", jobs: 540,
    brands: ["Hyundai", "Kia", "Nissan", "Honda"], specialities: ["Budget servicing", "Brakes"],
    included: ["Oil & filter change", "Brake inspection"] },
  { id: 7, name: "Jumeirah Auto Care", premium: true, rating: 4.9, reviews: "1.6k", area: "Umm Suqeim", emirate: "Dubai", from: 219,
    address: "Umm Suqeim Road, Al Quoz 3, Dubai", hours: "Open daily 8am to 9pm",
    about: "Dealer-alternative servicing and detailing centre in Dubai with OEM parts, digital health checks and free valet pickup.",
    offers: ["General Servicing", "Car Wash and Detailing", "Brake Service", "AC & Climate Control", "RTA Pre-Inspection"],
    distanceKm: 3.4, nextSlot: "Today 4:30 PM", warranty: "12 months", collection: true, completion: "2 hours", jobs: 1520,
    brands: ["Toyota", "Lexus", "Mercedes-Benz", "BMW", "Land Rover"], specialities: ["Logbook servicing", "Detailing", "Valet pickup"],
    included: ["Synthetic oil & filter", "36-point digital check", "Exterior foam wash"] },
  { id: 8, name: "Al Barsha Motor Works", rating: 4.8, reviews: "1.3k", area: "Al Barsha", emirate: "Dubai", from: 175,
    address: "Al Barsha South, Dubai", hours: "Open daily 8am to 8pm",
    about: "Trusted neighbourhood workshop for minor and major car servicing, diagnostics and deep interior detailing.",
    offers: ["General Servicing", "Car Wash and Detailing", "Mechanical Repair", "Diagnostics & Electrical", "Battery Service"],
    distanceKm: 6.2, nextSlot: "Today 6:00 PM", warranty: "12 months", collection: true, completion: "2.5 hours", jobs: 1190,
    brands: ["Toyota", "Nissan", "Honda", "Hyundai", "Kia", "Ford"], specialities: ["Minor & major service", "Japanese & Korean"],
    included: ["Oil & OEM filter", "Brake & tyre check", "Fluid top-up"] },
  { id: 9, name: "Deira Express Servicing", rating: 4.7, reviews: "940", area: "Deira", emirate: "Dubai", from: 155,
    address: "Al Khabaisi, Deira, Dubai", hours: "Open Mon to Sat 8am to 8pm",
    about: "Fast-bay service and wash centre offering transparent fixed-price oil changes, full servicing and steam detailing.",
    offers: ["General Servicing", "Car Wash and Detailing", "Tyres & Alignment", "Brake Service"],
    distanceKm: 11.5, nextSlot: "Tomorrow 8:30 AM", warranty: "6 months", collection: false, completion: "90 mins", jobs: 890,
    brands: ["Toyota", "Nissan", "Mitsubishi", "Mazda", "Hyundai"], specialities: ["Express servicing", "Steam detailing"],
    included: ["Oil & filter change", "Air filter clean", "Vacuum & wash"] },
];

/* ---------- 5. REVIEWS ---------- */
export const reviews = [
  {
    name: "Ahmed K.",
    car: "Toyota Land Cruiser · Major Service",
    text: "Karevo makes it effortless to compare verified garages across Dubai and book with full transparency. I saw the exact fixed price upfront and confirmed my slot in minutes without a single phone call.",
  },
  {
    name: "Fatima R.",
    car: "Mercedes-Benz GLC · Brake Replacement",
    text: "Received three itemized quotes from Al Quoz and Dubai Marina workshops within an hour and saved nearly 30% over the agency. The real-time photo updates during the job were brilliant.",
  },
  {
    name: "Rahul M.",
    car: "BMW 5 Series · Urgent Battery",
    text: "Battery died at my office in Business Bay before a meeting. A verified technician arrived in 25 minutes, tested the alternator on the spot, and got me back on the road.",
  },
  {
    name: "Sarah L.",
    car: "Range Rover Evoque · Annual Service",
    text: "Clear fixed prices and zero surprise add-ons at handover. I booked my annual service with pickup and drop-off from Jumeirah in under two minutes.",
  },
  {
    name: "Omar A.",
    car: "Nissan Patrol · RTA Pre-Inspection",
    text: "The RTA pre-inspection saved me a failed renewal test. They spotted worn suspension bushes early, sent a clear breakdown, and took the car through passing for me.",
  },
  {
    name: "Priya S.",
    car: "Audi Q5 · AC & Diagnostics",
    text: "Love having my entire service history, digital invoices, and warranty details in one dashboard. Comparing genuine reviews and turnaround times side by side removes all guesswork.",
  },
];

/* ---------- 6. HOW IT WORKS: the 4 steps ---------- */
export const steps = [
  { icon: "car",      line1: "Choose Your Vehicle",   line2: "or Request a Quote" },
  { icon: "scale",    line1: "Compare Garages",       line2: "& Prices" },
  { icon: "calendar", line1: "Book Your Appointment", line2: "" },
  { icon: "check",    line1: "Track & Manage",        line2: "Your Service" },
];

/* ---------- 7. VEHICLE PICKER ---------- */
export const carModels = {
  "Toyota": ["Camry", "Corolla", "Land Cruiser", "Prado", "Hilux", "RAV4", "Yaris", "Fortuner", "Innova", "Rush", "Highlander", "Supra", "GR86", "HiAce", "Corolla Cross", "Urban Cruiser", "Crown"],
  "Nissan": ["Patrol", "Altima", "Sunny", "X-Trail", "Kicks", "Pathfinder", "Maxima", "Sentra", "Navara", "Urvan", "Z", "GT-R", "X-Terra", "Magnite"],
  "Honda": ["Accord", "Civic", "CR-V", "City", "Pilot", "HR-V", "ZR-V", "Odyssey"],
  "Hyundai": ["Elantra", "Sonata", "Tucson", "Santa Fe", "Accent", "Creta", "Palisade", "Kona", "Venue", "Staria", "Azera", "Veloster", "Ioniq 5", "Ioniq 6"],
  "Kia": ["Sportage", "Sorento", "Cerato", "Picanto", "Seltos", "Telluride", "Carnival", "K5", "K3", "Rio", "Soul", "Pegas", "Sonet", "EV6", "EV9"],
  "Ford": ["Explorer", "Edge", "Mustang", "F-150", "Territory", "Ranger", "Expedition", "Bronco", "Escape", "Taurus", "Focus", "EcoSport"],
  "Chevrolet": ["Tahoe", "Suburban", "Malibu", "Captiva", "Camaro", "Silverado", "Traverse", "Trailblazer", "Blazer", "Groove", "Corvette"],
  "Mitsubishi": ["Pajero", "Outlander", "ASX", "L200", "Attrage", "Montero Sport", "Eclipse Cross", "Xpander"],
  "Mazda": ["Mazda3", "Mazda6", "CX-5", "CX-9", "CX-30", "CX-3", "CX-60", "CX-90", "MX-5"],
  "Lexus": ["ES", "LS", "RX", "LX", "NX", "GX", "IS", "UX", "RC", "LC", "TX", "RZ"],
  "BMW": ["1 Series", "2 Series", "3 Series", "4 Series", "5 Series", "7 Series", "8 Series", "X1", "X2", "X3", "X4", "X5", "X6", "X7", "M3", "M4", "M5", "i4", "iX"],
  "Mercedes-Benz": ["A-Class", "C-Class", "E-Class", "S-Class", "CLA", "CLS", "GLA", "GLB", "GLC", "GLE", "GLS", "G-Class", "AMG GT", "EQE", "EQS"],
  "Audi": ["A3", "A4", "A5", "A6", "A7", "A8", "Q2", "Q3", "Q5", "Q7", "Q8", "e-tron", "RS6", "R8"],
  "Land Rover": ["Range Rover", "Range Rover Sport", "Range Rover Velar", "Range Rover Evoque", "Defender", "Discovery", "Discovery Sport"],
  "Porsche": ["911", "Cayenne", "Macan", "Panamera", "Taycan", "718 Boxster", "718 Cayman"],
  "Volkswagen": ["Golf", "Passat", "Tiguan", "Touareg", "Teramont", "T-Roc", "Jetta", "Arteon", "ID.4"],
  "Jeep": ["Wrangler", "Grand Cherokee", "Cherokee", "Compass", "Gladiator", "Renegade"],
  "GMC": ["Yukon", "Sierra", "Acadia", "Terrain", "Hummer EV"],
  "Cadillac": ["Escalade", "XT4", "XT5", "XT6", "CT4", "CT5"],
  "Infiniti": ["QX80", "QX60", "QX55", "QX50", "Q50", "Q60"],
  "Volvo": ["XC40", "XC60", "XC90", "S60", "S90", "C40"],
  "Tesla": ["Model 3", "Model Y", "Model S", "Model X", "Cybertruck"],
  "MG": ["MG5", "MG6", "ZS", "HS", "RX5", "RX8", "GT", "One", "Whale"],
  "Jetour": ["T2", "Dashing", "X70 Plus", "X90 Plus"],
  "Geely": ["Coolray", "Monjaro", "Tugella", "Emgrand", "Starray"],
  "Changan": ["UNI-K", "UNI-T", "UNI-V", "CS35 Plus", "CS75 Plus", "CS95", "Eado"],
  "Haval": ["H6", "Jolion", "Dargo", "H9"],
  "BYD": ["Atto 3", "Seal", "Han", "Song Plus", "Qin Plus"],
  "Subaru": ["Forester", "Outback", "XV / Crosstrek", "WRX", "BRZ"],
  "Suzuki": ["Swift", "Jimny", "Vitara", "Grand Vitara", "Baleno", "Ciaz", "Dzire"],
  "Peugeot": ["208", "308", "508", "2008", "3008", "5008"],
  "Other": ["Other"],
};
export const carMakes = Object.keys(carModels);
export const carYears = Array.from({ length: 28 }, (_, i) => String(2026 - i));

/* ---------- 8. SAVED VEHICLES ---------- */
export const savedVehicles = [
  { id: 1, year: 2023, make: "Mercedes-Benz", model: "GLC",          reg: "Dubai • 12345",   primary: true },
  { id: 2, year: 2020, make: "Toyota",        model: "Land Cruiser", reg: "Dubai • A 67890" },
];
export const vehicleLabel = (v) => `${v.year} ${v.make} ${v.model}`;

/* ---------- 9. THE STEPS SHOWN FOR EACH HERO JOURNEY ---------- */
export const bookJourney = [
  "Select your vehicle and service",
  "Choose a garage at a fixed price",
  "Pick your time slot and confirm",
  "Track your service live",
];
export const quoteJourney = [
  "Describe the problem, add photos, video or noise",
  "Your request goes to suitable garages",
  "Compare itemised quotes (valid 48 hours)",
  "Select a garage, book and track the job",
];
export const garageJourney = [
  "Choose your location",
  "Browse verified garages",
  "Check ratings, prices and availability",
  "Book a service or request a quote",
];

/* ---------- 10. HOW IT WORKS: one list for each journey ---------- */
export const howBook = [
  { icon: "car",      line1: "Choose Your Vehicle",    line2: "& Service" },
  { icon: "scale",    line1: "Compare Fixed-Price",    line2: "Garages" },
  { icon: "calendar", line1: "Pick a Time Slot",       line2: "& Confirm" },
  { icon: "check",    line1: "Track & Manage",         line2: "Your Service" },
];
export const howQuote = [
  { icon: "chat",     line1: "Describe the Problem,",  line2: "Add Photos or Video" },
  { icon: "garage",   line1: "3 Garages Send",         line2: "Itemised Quotes" },
  { icon: "scale",    line1: "Compare & Choose",       line2: "Your Garage" },
  { icon: "check",    line1: "Book, Track",            line2: "& Pay" },
];