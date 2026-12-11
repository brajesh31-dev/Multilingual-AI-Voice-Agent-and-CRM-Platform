/** Original eight-industry catalog, reviewed for fictional demonstration. */
import {validateCatalog,makePrompt,makeGreetings} from './agentPolicy.js';

const v = (key, fallback = "") => process.env[key] || fallback;

/* Legacy provider configuration retained; not verified or enabled for live use. */
export function buildTranscriber() {
  return { provider: "deepgram", model: "nova-2", language: "multi" };
}

export function buildVoice() {
  if (v("MULTILINGUAL_VOICE").toLowerCase() === "elevenlabs") {
    return {
      provider: "11labs",
      voiceId: v("ELEVENLABS_VOICE_ID", "21m00Tcm4TlvDq8ikWAM"), // Rachel (multilingual)
      model: "eleven_multilingual_v2",
    };
  }
  return { provider: "deepgram", voiceId: "asteria" };
}

/* ----------------------------------------------------------------------------
 * THE AGENTS
 * -------------------------------------------------------------------------- */
export const AGENTS = [
  {
    key: "voxnexus",
    brand: "VoxNexus AI",
    industry: "Software & AI Agency",
    agentName: "Riya",
    color: "#6c8cff",
    emoji: "🤖",
    tagline: "Explore AI and software workflows.",
    blurb: "Fictional software consultation and automation assistant.",
    fictional: true,
    services: [
      { key: "strategy", name: "Free Strategy Call", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Understand your goals and map what we'd build." },
      { key: "voicebuild", name: "AI Voice Agent Build", durationMin: 45, priceHint: "fictional example; no actual price", desc: "A custom voice agent like this one for your business." },
      { key: "webapp", name: "Web / App Development", durationMin: 45, priceHint: "fictional example; no actual price", desc: "Websites, web apps and mobile apps." },
      { key: "automation", name: "Automation & CRM Setup", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Connect your tools and automate the busywork." },
    ],
    hooks: {
      en: "Curious how AI voice agents could work for your business?",
      hi: "जानना चाहेंगे कि AI वॉइस एजेंट आपके बिज़नेस के लिए कैसे काम कर सकते हैं?",
      mr: "AI व्हॉइस एजंट तुमच्या व्यवसायासाठी कसे काम करू शकतात हे जाणून घ्यायचं आहे का?",
    },
  },
  {
    key: "realestate",
    brand: "Skyline Realty",
    industry: "Real Estate",
    agentName: "Aarav",
    color: "#38d39f",
    emoji: "🏙️",
    tagline: "Explore property consultation scenarios.",
    blurb: "Fictional property inquiry and site-visit assistant.",
    fictional: true,
    services: [
      { key: "sitevisit", name: "Site Visit", durationMin: 60, priceHint: "fictional example; no actual price", desc: "See the property in person with our team." },
      { key: "consult", name: "Property Consultation", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Discuss requirements and shortlist options." },
      { key: "investment", name: "Investment Advisory", durationMin: 45, priceHint: "fictional example; no actual price", desc: "Explore questions to ask a qualified property professional." },
      { key: "virtualtour", name: "Virtual Tour", durationMin: 30, priceHint: "fictional example; no actual price", desc: "A guided online walkthrough." },
    ],
    hooks: {
      en: "Are you looking to buy, rent, or invest in a property?",
      hi: "क्या आप कोई प्रॉपर्टी खरीदना, किराए पर लेना या निवेश करना चाहते हैं?",
      mr: "तुम्ही प्रॉपर्टी खरेदी, भाड्याने किंवा गुंतवणूक करण्याचा विचार करताय का?",
    },
  },
  {
    key: "events",
    brand: "Stellar Events",
    industry: "Event Management & PR",
    agentName: "Neha",
    color: "#ff7a59",
    emoji: "🎉",
    tagline: "Explore event planning scenarios.",
    blurb: "Fictional event briefing and planning assistant.",
    fictional: true,
    services: [
      { key: "discovery", name: "Discovery Consultation", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Understand your vision and budget." },
      { key: "wedding", name: "Wedding Planning", durationMin: 45, priceHint: "fictional example; no actual price", desc: "Full-service wedding production." },
      { key: "corporate", name: "Corporate Event", durationMin: 45, priceHint: "fictional example; no actual price", desc: "Conferences, award nights, dealer meets." },
      { key: "activation", name: "Brand Activation", durationMin: 45, priceHint: "fictional example; no actual price", desc: "Multi-city launches and activations." },
    ],
    hooks: {
      en: "What's the occasion you're planning?",
      hi: "आप किस मौके की प्लानिंग कर रहे हैं?",
      mr: "तुम्ही कोणत्या कार्यक्रमाची तयारी करताय?",
    },
  },
  {
    key: "education",
    brand: "BrightFuture Academy",
    industry: "Schools & Colleges",
    agentName: "Anjali",
    color: "#ffb454",
    emoji: "🎓",
    tagline: "Explore campus and program inquiries.",
    blurb: "Fictional admissions information and tour assistant.",
    fictional: true,
    services: [
      { key: "tour", name: "Campus Tour", durationMin: 45, priceHint: "fictional example; no actual price", desc: "Visit the campus and meet faculty." },
      { key: "counselling", name: "Admission Counselling", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Guidance on courses and admission." },
      { key: "demo", name: "Course / Class Demo", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Sit in on a sample class." },
      { key: "parentmeet", name: "Parent Meeting", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Discuss your child's needs." },
    ],
    hooks: {
      en: "Are you looking for admission for your child or yourself?",
      hi: "क्या आप अपने बच्चे के लिए या खुद के लिए एडमिशन ढूंढ रहे हैं?",
      mr: "तुम्ही तुमच्या मुलासाठी किंवा स्वतःसाठी प्रवेश शोधताय का?",
    },
  },
  {
    key: "healthcare",
    brand: "CarePlus Clinic",
    industry: "Healthcare & Clinics",
    agentName: "Meera",
    color: "#4fc3f7",
    emoji: "🩺",
    tagline: "Explore administrative appointment scheduling.",
    blurb: "Fictional clinic reception assistant for scheduling only.",
    fictional: true,
    services: [
      { key: "consult", name: "Doctor Consultation", durationMin: 20, priceHint: "fictional example; no actual price", desc: "Explore an administrative consultation scheduling scenario." },
      { key: "checkup", name: "Health Checkup", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Explore a checkup scheduling scenario." },
      { key: "dental", name: "Dental Visit", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Explore dental appointment scheduling." },
      { key: "followup", name: "Follow-up", durationMin: 15, priceHint: "fictional example; no actual price", desc: "Schedule a follow-up inquiry without sharing medical records." },
    ],
    hooks: {
      en: "Would you like to book an appointment with one of our doctors?",
      hi: "क्या आप हमारे किसी डॉक्टर के साथ अपॉइंटमेंट बुक करना चाहेंगे?",
      mr: "तुम्हाला आमच्या डॉक्टरांकडे अपॉइंटमेंट बुक करायची आहे का?",
    },
  },
  {
    key: "restaurant",
    brand: "Spice Route",
    industry: "Restaurant & Hospitality",
    agentName: "Rohan",
    color: "#ef5350",
    emoji: "🍽️",
    tagline: "Explore dining and catering inquiries.",
    blurb: "Fictional restaurant reservations and catering assistant.",
    fictional: true,
    services: [
      { key: "reservation", name: "Table Reservation", durationMin: 90, priceHint: "fictional example; no actual price", desc: "Reserve a table for your party." },
      { key: "private", name: "Private Dining", durationMin: 120, priceHint: "fictional example; no actual price", desc: "A private area for your group." },
      { key: "catering", name: "Catering Enquiry", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Catering for your event." },
      { key: "takeaway", name: "Takeaway / Pre-order", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Order ahead for pickup." },
    ],
    hooks: {
      en: "Would you like to reserve a table or plan something special?",
      hi: "क्या आप टेबल बुक करना चाहेंगे या कुछ ख़ास प्लान कर रहे हैं?",
      mr: "तुम्हाला टेबल बुक करायचं आहे का, की काही खास प्लॅन करताय?",
    },
  },
  {
    key: "salon",
    brand: "Glow Studio",
    industry: "Salon & Spa",
    agentName: "Sara",
    color: "#ce93d8",
    emoji: "💇",
    tagline: "Explore salon and spa service scheduling.",
    blurb: "Fictional personal care service scheduling assistant.",
    fictional: true,
    services: [
      { key: "haircut", name: "Haircut & Style", durationMin: 45, priceHint: "fictional example; no actual price", desc: "Cut, wash and styling." },
      { key: "spa", name: "Spa Package", durationMin: 90, priceHint: "fictional example; no actual price", desc: "Relaxing full spa experience." },
      { key: "bridal", name: "Bridal Package", durationMin: 180, priceHint: "fictional example; no actual price", desc: "Complete bridal makeover." },
      { key: "color", name: "Hair Color / Treatment", durationMin: 90, priceHint: "fictional example; no actual price", desc: "Color, keratin and treatments." },
    ],
    hooks: {
      en: "Which service would you like to book today?",
      hi: "आज आप कौन-सी सर्विस बुक करना चाहेंगी?",
      mr: "आज तुम्हाला कोणती सर्व्हिस बुक करायची आहे?",
    },
  },
  {
    key: "automotive",
    brand: "DriveMax Motors",
    industry: "Car Dealership & Automotive",
    agentName: "Vikram",
    color: "#90a4ae",
    emoji: "🚗",
    tagline: "Explore vehicle and service inquiries.",
    blurb: "Fictional automotive inquiry and test-drive assistant.",
    fictional: true,
    services: [
      { key: "testdrive", name: "Test Drive", durationMin: 45, priceHint: "fictional example; no actual price", desc: "Drive your shortlisted car." },
      { key: "sales", name: "Sales Consultation", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Compare models, finance and offers." },
      { key: "service", name: "Service Booking", durationMin: 60, priceHint: "fictional example; no actual price", desc: "Schedule your car's service." },
      { key: "tradein", name: "Trade-in Valuation", durationMin: 30, priceHint: "fictional example; no actual price", desc: "Value your current car." },
    ],
    hooks: {
      en: "Are you looking to buy a new car, or book a service?",
      hi: "क्या आप नई कार खरीदना चाहते हैं, या सर्विस बुक करना चाहते हैं?",
      mr: "तुम्ही नवीन कार घ्यायचा विचार करताय, की सर्व्हिस बुक करायची आहे?",
    },
  },
];

/**
 * Provisioned Vapi assistant IDs (written here by scripts/provisionAll.js output).
 * Baked in so the public catalog never depends on a cold serverless DB read.
 * Re-provisioning keeps these IDs stable (PATCH, not re-create).
 */
export const ASSISTANT_IDS = {
  // Configure only authorized assistant IDs after provisioning.
};
AGENTS.forEach(a => { a.assistantId = null; });
validateCatalog(AGENTS);
for (const a of AGENTS) {
  for (const s of a.services) Object.freeze(s);
  Object.freeze(a.services); Object.freeze(a.hooks); Object.freeze(a);
}
Object.freeze(AGENTS); Object.freeze(ASSISTANT_IDS);

export const getAgent = (key) => AGENTS.find((a) => a.key === key);

/** Only catalog-owned, frozen configurations are accepted as system prompt sources. */
function trustedAgent(agent) {
  const canonical=getAgent(agent?.key);
  if(!canonical||canonical!==agent)throw new Error("Untrusted agent configuration");
  return canonical;
}
export function buildSystemPrompt(agent){return makePrompt(trustedAgent(agent));}
export function buildGreetings(agent){return makeGreetings(trustedAgent(agent));}
