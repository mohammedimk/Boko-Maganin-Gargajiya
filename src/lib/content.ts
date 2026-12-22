import type { Lang } from "./types";

export interface Section { heading: string; paragraphs: string[]; bullets?: string[] }
export interface PageContent { title: string; description: string; sections: Section[] }

/** Long-form page text. {site} is replaced with the configured site name. Hausa text must be reviewed by a competent Hausa speaker before launch. */
export const about: Record<Lang, PageContent> = {
  en: {
    title: "About this website",
    description: "{site} is a product information and enquiry catalogue, not a healthcare provider.",
    sections: [
      { heading: "What this website is", paragraphs: [
        "{site} is an online catalogue and enquiry channel for traditional products listed under their Hausa names.",
        "We are not a healthcare provider, a pharmacy or a clinic. We do not diagnose conditions, prescribe treatment or give medical advice.",
      ]},
      { heading: "How it works", paragraphs: [
        "You do not need an account. Search or browse the catalogue, open a product and tap the WhatsApp button. WhatsApp opens with a message ready for you to review; you must press send yourself.",
        "Nothing is ordered or paid for on this website. Prices, stock and product details are supplied by the seller and must be confirmed with them directly.",
      ]},
      { heading: "What a listing does not mean", paragraphs: [
        "Being listed here does not mean a product is approved, safe or effective. Regulatory information is shown only when the site owner has independently verified it.",
      ]},
    ],
  },
  ha: {
    title: "Game da wannan shafi",
    description: "{site} kundin bayanan samfura ne da hanyar yin tambaya, ba mai ba da kulawar lafiya ba.",
    sections: [
      { heading: "Menene wannan shafi", paragraphs: [
        "{site} kundin samfura ne na intanet da hanyar yin tambaya, inda ake jera samfuran gargajiya da sunayensu na Hausa.",
        "Ba mu asibiti ba ne, ba kantin magani ba ne. Ba ma gano cuta, ba ma rubuta magani, kuma ba ma ba da shawarar likita.",
      ]},
      { heading: "Yadda yake aiki", paragraphs: [
        "Ba sai ka yi rajista ba. Bincika ko duba kundin, buɗe samfuri, sannan ka danna maɓallin WhatsApp. WhatsApp zai buɗe da saƙon da aka shirya maka ka duba; dole ne kai da kanka ka danna aika.",
        "Ba a yin oda ko biyan kuɗi a wannan shafi. Mai sayarwa ne ke bayar da farashi, samuwa da bayanan samfuri, kuma dole a tabbatar da su kai tsaye da shi.",
      ]},
      { heading: "Abin da jera samfuri ba ya nufi", paragraphs: [
        "Jera samfuri a nan ba yana nufin an amince da shi ba, ko yana da aminci, ko yana aiki. Ana nuna bayanin hukuma ne kawai idan mai shafin ya tabbatar da shi da kansa.",
      ]},
    ],
  },
};

export const safety: Record<Lang, PageContent> = {
  en: {
    title: "Safety notice and disclaimer",
    description: "Product information is provided by sellers and is not medical advice.",
    sections: [
      { heading: "Not medical advice", paragraphs: [
        "Product information is provided by the seller and is not medical advice. Traditional or herbal products can have risks and may interact with medicines. Consult a qualified healthcare professional before using any product, especially if pregnant, breastfeeding, giving it to a child, managing a health condition or taking medication.",
        "Never stop or change prescribed medicine because of anything you read on this website.",
        "If you or someone else is seriously unwell, go to the nearest hospital or health facility straight away.",
      ]},
      { heading: "A catalogue, not a healthcare provider", paragraphs: [
        "This website is a catalogue and enquiry channel. It does not diagnose, prescribe, recommend products for any illness, or replace a qualified health professional. Search results are not medical recommendations.",
      ]},
      { heading: "Confirm everything with the seller", paragraphs: [
        "Prices, stock and product details are supplied by the seller and can change. Confirm them directly with the seller on WhatsApp before you decide.",
      ]},
      { heading: "Regulatory information", paragraphs: [
        "Regulatory or registration details (for example a NAFDAC number) are shown only when the site owner has independently verified the exact product and its registration. If nothing is shown, it has not been verified here. Being listed does not mean a product is approved, safe or effective.",
      ]},
      { heading: "Limits of the information", paragraphs: [
        "We do not provide dosage, preparation, treatment or safety instructions. Ask the seller and a qualified health professional.",
      ]},
      { heading: "Report a listing", paragraphs: [
        "If a listing looks inaccurate, unsafe, misleading or possibly unlawful, please report it from the product page or the contact page. We will review it and may remove it.",
      ]},
    ],
  },
  ha: {
    title: "Sanarwar tsaro da ƙin ɗaukar nauyi",
    description: "Masu sayarwa ne ke bayar da bayanan samfura, kuma ba shawarar likita ba ne.",
    sections: [
      { heading: "Ba shawarar likita ba ce", paragraphs: [
        "Mai sayarwa ne ya bayar da bayanin samfurin, kuma ba shawarar likita ba ce. Magungunan gargajiya ko na ganye na iya haifar da illa kuma suna iya haɗuwa da magungunan asibiti. Ka tuntuɓi ƙwararren ma'aikacin lafiya kafin ka yi amfani da kowane samfuri, musamman idan kana da ciki, kana shayarwa, za ka ba yaro, kana da wata cuta, ko kana shan magani.",
        "Kada ka daina ko ka canza maganin da likita ya rubuta maka saboda wani abu da ka karanta a wannan shafi.",
        "Idan kai ko wani yana cikin mummunar rashin lafiya, nan da nan ka je asibiti ko cibiyar lafiya mafi kusa.",
      ]},
      { heading: "Kundin samfura ne, ba mai ba da kulawar lafiya ba", paragraphs: [
        "Wannan shafi kundin samfura ne da hanyar yin tambaya. Ba ya gano cuta, ba ya rubuta magani, ba ya ba da shawarar wani samfuri ga wata cuta, kuma ba ya maye gurbin ƙwararren ma'aikacin lafiya. Sakamakon bincike ba shawarar likita ba ne.",
      ]},
      { heading: "Ka tabbatar da komai da mai sayarwa", paragraphs: [
        "Mai sayarwa ne ke bayar da farashi, samuwa da bayanan samfuri, kuma suna iya canzawa. Ka tabbatar da su kai tsaye da mai sayarwa ta WhatsApp kafin ka yanke shawara.",
      ]},
      { heading: "Bayanin hukuma", paragraphs: [
        "Ana nuna bayanin hukuma ko rajista (misali lambar NAFDAC) ne kawai idan mai shafin ya tabbatar da ainihin samfurin da rajistarsa da kansa. Idan ba a nuna komai ba, ba a tabbatar da shi a nan ba. Jera samfuri ba yana nufin an amince da shi ba, ko yana da aminci, ko yana aiki.",
      ]},
      { heading: "Iyakar bayanin", paragraphs: [
        "Ba ma bayar da umarnin adadin sha, shiri, magani ko tsaro. Ka tambayi mai sayarwa da ƙwararren ma'aikacin lafiya.",
      ]},
      { heading: "Kai rahoton samfuri", paragraphs: [
        "Idan wani samfuri bai dace ba, mai haɗari, mai ruɗarwa ko zai iya saɓa doka, don Allah ka kai rahoto daga shafin samfurin ko shafin tuntuɓa. Za mu duba, kuma za mu iya cire shi.",
      ]},
    ],
  },
};

export const privacy: Record<Lang, PageContent> = {
  en: {
    title: "Privacy notice",
    description: "What this website does and does not collect.",
    sections: [
      { heading: "What we do not collect", paragraphs: [
        "Visitors do not register, sign in or give an email address, name or password. There is no checkout and no payment on this website. We do not use advertising or tracking cookies.",
      ]},
      { heading: "What the website stores in your browser", paragraphs: [
        "One small functional cookie remembers your language choice (Hausa or English). It is not used to identify you.",
      ]},
      { heading: "WhatsApp", paragraphs: [
        "When you tap a WhatsApp button you leave this website. WhatsApp opens with a message you can edit. Your phone number and message are shared with the seller through WhatsApp under WhatsApp's own terms and privacy policy; this website does not see or store them. Please do not include private health details in your first message.",
      ]},
      { heading: "Technical logs", paragraphs: [
        "Our hosting and database providers (Vercel and Supabase) may keep standard technical logs, such as IP address and requested page, for security and operation.",
      ]},
      { heading: "Administrators", paragraphs: [
        "Only authorised site administrators sign in. Their sign-in uses secure cookies and an internal audit log records which administrator changed which product and when.",
      ]},
      { heading: "Questions", paragraphs: [
        "Use the contact page for any privacy question. The site owner should confirm that this notice meets the legal requirements that apply to their business, including Nigerian data-protection law.",
      ]},
    ],
  },
  ha: {
    title: "Sanarwar sirri",
    description: "Abin da wannan shafi ke tattarawa da wanda ba ya tattarawa.",
    sections: [
      { heading: "Abin da ba mu tattarawa", paragraphs: [
        "Baƙi ba sa yin rajista, ba sa shiga da asusu, kuma ba sa bayar da imel, suna ko kalmar sirri. Babu biyan kuɗi a wannan shafi. Ba ma amfani da kukis na talla ko bin diddigi.",
      ]},
      { heading: "Abin da shafin ke ajiyewa a burauzarka", paragraphs: [
        "Ƙaramin kuki guda ɗaya yana tuna harshen da ka zaɓa (Hausa ko Turanci). Ba a amfani da shi wajen gane ka.",
      ]},
      { heading: "WhatsApp", paragraphs: [
        "Idan ka danna maɓallin WhatsApp, kana barin wannan shafi. WhatsApp yana buɗewa da saƙon da za ka iya gyarawa. Lambar wayarka da saƙonka suna isa ga mai sayarwa ta WhatsApp bisa ƙa'idojin WhatsApp; wannan shafi ba ya gani ko ajiye su. Don Allah kada ka saka bayanan lafiyarka na sirri a saƙonka na farko.",
      ]},
      { heading: "Bayanan fasaha", paragraphs: [
        "Kamfanonin da ke ɗaukar shafin da rumbun bayanai (Vercel da Supabase) na iya ajiye bayanan fasaha na yau da kullum, kamar adireshin IP da shafin da aka nema, don tsaro da gudanarwa.",
      ]},
      { heading: "Masu gudanarwa", paragraphs: [
        "Masu gudanar da shafi da aka ba izini ne kaɗai ke shiga. Shigarsu tana amfani da amintattun kukis, kuma rajistar cikin gida tana nuna wane mai gudanarwa ya canza wane samfuri da lokacin.",
      ]},
      { heading: "Tambayoyi", paragraphs: [
        "Yi amfani da shafin tuntuɓa don kowace tambaya game da sirri. Mai shafin ya tabbatar cewa wannan sanarwa ta cika ƙa'idojin doka da suka shafi kasuwancinsa, ciki har da dokar kare bayanai ta Najeriya.",
      ]},
    ],
  },
};
