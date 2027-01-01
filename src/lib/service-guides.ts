import 'server-only'

// Written for customers planning a fitting. Pricing, availability and photos
// remain in the catalogue so the guides cannot override an admin's changes.
type Guide = [title: string, intro: string, fit: string, question: string, answer: string]
export const guides: Record<string, Guide> = {
  blouse: [
    'Saree blouse stitching',
    'Choose the neckline, sleeve length and back design to go with your saree. A favourite blouse makes a useful starting point, especially if you want a little more room in the sleeves.',
    'Bring the blouse piece with its borders intact. Show us where you want the border on your sleeves and which side you drape your pallu over before we mark the fabric.',
    'How do I choose between a regular and a padded blouse?',
    'A regular blouse can be fitted over the innerwear you plan to use. For a low or open back, ask about cups, lining and how the blouse will fasten. These choices affect both the fit and the quote.',
  ],
  'bridal-blouse': [
    'Bridal blouse stitching',
    'Plan the blouse around your wedding saree or lehenga, including embroidery placement, the back fastening and where the dupatta will be pinned.',
    'Bring a photo of your jewellery and the actual blouse piece. A broad necklace can hide a detailed neckline, and heavy sleeve motifs leave less room for altering the armhole.',
    'What should I check at a bridal blouse trial?',
    'Lift your arms, reach across your body and sit down. Check that the hem meets the lehenga where you want it to and that the shoulder stays in place under the dupatta. Share your wedding date when you enquire so we can discuss trial time.',
  ],
  'padded-blouse': [
    'Padded blouse stitching',
    'A blouse with built-in cups needs the right placement as well as the right size. Discuss the neckline, cup shape and amount of coverage before choosing the lining.',
    'Show us your preferred shoulder width and back depth. We can use a well-fitting blouse as a reference for the bust point and underbust seam.',
    'Can I have padding in a deep-back blouse?',
    'Bring the back design along. We’ll check how much structure the straps, band and closure provide, then discuss which cup and lining options will work with the fabric.',
  ],
  'salwar-suit': [
    'Salwar suit stitching',
    'Pair a straight or shaped kameez with a salwar gathered to your preferred fullness. Tell us if you prefer a narrow ankle opening or a wider, softer drape.',
    'Bring all the pieces of your suit together. We’ll check the kameez border, sleeve print and dupatta colours, then plan how much cloth to leave for the salwar pleats.',
    'Can I use my old salwar as a fitting reference?',
    'Yes. Choose a pair you can sit and climb stairs in comfortably. Point out any changes you want to the rise, ankle opening or waistband before we measure.',
  ],
  'anarkali-suit': [
    'Anarkali suit stitching',
    'A 12-kali Anarkali gets its flare from twelve panels. We can plan the waist seam, sleeve shape and finished length around your height and the way your fabric falls.',
    'Choose your footwear before deciding the length. If the fabric has a repeating motif or a wide border, show it to us before cutting so we can plan how the panels will meet.',
    'How much fabric do I need for a flared Anarkali?',
    'It depends on the fabric width, panel length and flare. Send the available length and width with a design photo before buying more cloth. We can discuss how full a skirt the fabric will allow.',
  ],
  'collar-kurta-pajama': [
    'Collar kurta and pajama stitching',
    'A tailored kurta with a standing or shirt-style collar pairs well with straight pajama bottoms. Choose the placket length, cuff style and side slits to suit your day.',
    'For the neckline, bring a kurta that feels comfortable when buttoned. Decide whether the bottom should stop at the ankle or gather slightly over your shoes.',
    'Can the collar be soft for daily wear?',
    'Yes, discuss a softer finish for cotton and other light fabrics. A firmer lining can help a taller band keep its shape, but we’ll check that it feels comfortable against the neck.',
  ],
  'suit-with-cigarette-pants': [
    'Suit stitching with cigarette pants',
    'A slim ankle-length trouser gives a clean line under a kurta. Choose the kurta length, trouser opening and slit height together to get the proportions right.',
    'Try sitting in a pair of trousers you like. Note where the waistband rests and whether you want extra room through the thigh or calf. These details matter with a narrow leg.',
    'Will I need a slit at the ankle?',
    'That depends on the hem width and how much the fabric stretches. A small side slit can help the foot pass through a close-fitting opening.',
  ],
  'palazzo-suit': [
    'Palazzo suit stitching',
    'Pair your kurta with wide-leg palazzo pants. Light rayon falls close to the leg, while a crisper cotton holds a broader shape.',
    'Decide how much width you want at the hem and how high you wear the waistband. Bring the sandals you plan to wear so we can mark a length that clears the floor.',
    'Can a palazzo suit have pockets?',
    'Ask us to check the side seams and fabric weight. Pocket bags are easier to conceal in opaque fabric and can show through a pale or very light palazzo.',
  ],
  lehenga: [
    'Lehenga stitching',
    'Have a lehenga skirt stitched to your waist, preferred flare and heel height. This option is for the skirt if you already have a blouse or want to style it separately.',
    'Bring the border, lining and any separate panels. We’ll discuss the waist fastening, the fall of the skirt and how the hem looks with your shoes.',
    'Do I need can-can under my lehenga?',
    'For a fuller shape, ask about adding a layer of can-can. For a softer skirt that is easy to sit in, a lighter lining may be enough. We’ll confirm the cost separately.',
  ],
  'lehenga-choli': [
    'Lehenga choli stitching',
    'Plan the skirt and choli as a set. We’ll coordinate the blouse length, waistband position and dupatta drape so the pieces meet where you want them to.',
    'Bring all the fabric pieces and a photo of the drape. If you want to show a border on both the choli sleeve and skirt, leave it attached until we plan the cut.',
    'Should I bring my dupatta to the fitting?',
    'Yes. Its weight and the way you pin it can affect the shoulder and neckline. It also helps us position embroidered details where they will be visible.',
  ],
  'semi-stitched-lehenga': [
    'Semi-stitched lehenga finishing',
    'Bought a semi-stitched lehenga online? Bring the panels, waistband and lining so we can check which seams are open and how much adjustment is possible.',
    'Keep the tags and extra fabric until we’ve checked the waist allowance. Marking the length in your event shoes helps protect an embroidered hem from unnecessary trimming.',
    'Can a semi-stitched lehenga be shortened without cutting the border?',
    'Sometimes the length can be adjusted from the waist. We’ll check the panel shape, zip position and embroidery before suggesting a method. Tell us if the blouse piece also needs stitching.',
  ],
  petticoat: [
    'Saree petticoat stitching',
    'Choose where the waistband sits and how much room you need for walking. A fitted petticoat can help a light saree drape smoothly, while a fuller cut gives a wider stride.',
    'Keep your saree and footwear nearby. We’ll plan a hem that sits above the saree edge and check whether a drawstring or another waistband suits your tuck.',
    'Which colour works under a sheer saree?',
    'Hold the saree over the petticoat fabric in daylight. A close match to the body of the saree usually blends in better than a match to a contrasting border.',
  ],
  'ready-to-wear-saree': [
    'Ready-to-wear saree stitching',
    'Turn your saree into a pre-pleated drape that is quicker to put on. We’ll plan the pleat position, waist fastening and pallu length around the way you wear it.',
    'Bring the saree, blouse, petticoat and footwear you usually pair together. Tell us if you prefer the pallu loose or folded at the shoulder.',
    'Can a saree with a heavy border be pre-stitched?',
    'The border adds thickness to each pleat. We’ll check how the layers sit at the waist and where the decorative edge lands before deciding the pleat width.',
  ],
  'saree-fall-pico': [
    'Saree fall and pico',
    'A fall adds a strip of fabric along the lower edge of your saree. Pico stitching finishes exposed cut edges to help keep them from fraying.',
    'Show us the direction you drape the saree and any tassels, scallops or zari at the ends. We can check which edges need finishing and match the thread to the border.',
    'Does every new saree need both fall and pico?',
    'Some sarees already have finished edges. Bring yours unfolded at the ends so we can check the existing stitching and discuss whether it only needs a fall.',
  ],
  'womens-blazer': [
    'Women’s blazer stitching',
    'Plan the shoulder line, lapel width and button position of a custom blazer for work or an occasion. Decide how closely you want it to fit over your usual layers.',
    'Wear the shirt or top you expect to layer underneath. Reach forward with both arms to check room across the back, then check where the sleeve meets the wrist.',
    'Should I choose a lined blazer?',
    'A lining can help a structured jacket slide over sleeves. For a lighter jacket, discuss the fabric weight and how the inside seams will be finished before deciding.',
  ],
  'womens-two-piece-suit': [
    'Women’s two-piece suit stitching',
    'Have a jacket and trousers tailored together. We’ll coordinate the jacket length, trouser rise and leg width for a work suit or a formal occasion.',
    'Keep the full fabric length together so we can check grain, stripes or checks across both pieces. Bring the shoes and shirt you intend to wear with the suit.',
    'Can I choose different fits for the jacket and trousers?',
    'Yes. You might want a shaped jacket over a wide leg or a relaxed blazer with tapered trousers. Show both pieces in your reference photos so we can balance the proportions.',
  ],
  'womens-trousers': [
    'Women’s trouser stitching',
    'Choose the rise, leg shape and hem length of made-to-measure pants, from a straight office trouser to a wider, relaxed cut.',
    'Bring a pair that fits at the waist and point out any pulling at the hips or knees. We’ll check the rise while seated and the hem over your usual shoes.',
    'How do I decide the trouser length?',
    'An ankle-length style can end just above the shoe. A longer hem may rest on the shoe with a small fold. Bring your preferred heel height so the back hem clears the ground.',
  ],
  'womens-shirt': [
    'Women’s shirt stitching',
    'Choose a tailored work shirt or a relaxed everyday fit. We’ll discuss collar shape, cuff depth, placket and how much length to leave for tucking in.',
    'If your shirts gape between buttons, show us where it happens. We can plan the button spacing and room across the chest before cutting.',
    'Can I get a shirt stitched to wear untucked?',
    'Yes. A shorter curved hem can sit over trousers, while a straight hem with small side vents gives room at the hip. Bring your preferred bottoms to judge the length.',
  ],
  'co-ord-set': [
    'Co-ord set stitching',
    'Pair a top and bottoms in one fabric or two complementary prints. Decide whether you want a cropped top, longline shirt or tunic with your trousers.',
    'Plan the top length with the waistband height. If you have a directional print, leave the fabric uncut so we can align the pattern across both pieces.',
    'Can I mix sizes for the top and bottoms?',
    'Both pieces are measured separately. Tell us where you want the top to finish and how fitted the waist should feel when you sit down.',
  ],
  jumpsuit: [
    'Jumpsuit stitching',
    'A one-piece jumpsuit needs enough length through the torso to sit and move. Choose a fitted or easy waist, neckline and leg shape for your fabric.',
    'Bring your preferred shoes and think about the closure. A front opening, side zip and back zip each work differently when you dress without help.',
    'Why does my jumpsuit pull when I sit?',
    'A short torso length or tight rise can pull at the shoulder and waist. Show us an existing jumpsuit if you have one, and we’ll check the shoulder-to-waist length and rise together.',
  ],
  gown: [
    'Gown stitching',
    'Plan a floor-length gown around the occasion, from the shape of the bodice to the volume of the skirt. We’ll discuss the lining, closure and how the fabric moves.',
    'Bring your event shoes. The heel height affects the finished length, especially if you want a full skirt or a longer back hem.',
    'How can I make a long gown easier to walk in?',
    'Choose a front hem that clears your shoes and enough width for a comfortable step. With a narrow skirt, ask us about a slit or extra flare below the knee.',
  ],
  skirt: [
    'Skirt stitching',
    'Choose an A-line, flared or straight skirt cut to your preferred waist height. We’ll discuss pockets, closure and the length that works with your tops.',
    'Bring the top you want to pair with it. Check the waistband while seated, particularly if you plan to tuck in a thicker shirt.',
    'Can a straight skirt be comfortable for walking?',
    'A back vent or side slit can give you more room to step. The best opening depends on the skirt length and how much stretch the fabric has.',
  ],
  'western-dress': [
    'Western dress stitching',
    'Bring a dress design you like and your own fabric. We’ll plan the neckline, waist seam, sleeve and hem for a day dress or occasion wear.',
    'A photo from the side or back can show details that the front misses, such as a concealed zip, waist ties or a shaped seam. Bring a dress that fits well for comparison.',
    'Can I use cotton for a dress designed in a flowing fabric?',
    'Cotton can give the same cut more structure. We’ll check the drape of your fabric and suggest changes to gathers or flare if the reference uses a much softer cloth.',
  ],
}

export const doorstep = {
  title: 'Doorstep tailoring',
  image: '/images/laado/tailor.webp',
  intro:
    'Have a blouse, kurta, suit or dress made without a separate trip to the boutique. We take measurements at home in Gurugram, discuss the design and collect your fabric.',
  fit: 'Keep your fabric, a photo of the design and a garment that fits well together. For a suit, include the dupatta and bottom fabric. For a floor-length outfit, have your shoes ready. We’ll discuss the cut and confirm the quote before collecting your pieces.',
  question: 'Can I request measurements for more than one person?',
  answer:
    'Tell us how many people need fittings and which garments each person wants stitched. We’ll check how much time to set aside. For coordinated outfits, have each person’s fabric and design references ready separately.',
}
export const homeVisit = {
  question: 'Can I book a home visit in Gurgaon?',
  answer:
    'Yes, subject to availability in your area. Tell us your sector or neighbourhood when you enquire. We’ll confirm a time for measurements and fabric pickup, plus any visit or delivery charges.',
}
export const delivery = {
  question: 'How do I get my finished outfit?',
  answer:
    'We arrange delivery in Gurugram. Try on your garment when it arrives and contact us if the fit needs attention. For an event, share your wear date when you book.',
}
export const bulkIntro =
  'Planning matching outfits for a wedding or uniforms for your team? Share your quantities, fabric and timeline for a personalised quote.'
export const priceNote =
  'These starting prices cover stitching with your own fabric. We confirm the final quote after discussing the design and finishing.'
export const extrasNote =
  'Lining, padded cups, can-can and tassels cost extra. Ask about 48-hour delivery for select garments. We’ll confirm your quote and timing before stitching.'
