export const siteUrl = 'https://www.laadoboutique.in'

export const phones = ['+91 97162 99990', '+91 70119 17290']
export const hours = '9 am – 8 pm'
export const address =
  'Shop No. 2, Street 8C, Behind SCR Model School, Ashok Vihar Phase III Extension, Gurugram, Haryana 122006'
export const mapsUrl = 'https://maps.google.com/?cid=7358034575715616768'
export const dial = (number: string) => 'tel:' + number.replaceAll(' ', '')
export function mobile(input: string) {
  const digits = input.replace(/[ ()-]/g, '').replace(/^(?:\+?91|0)(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(digits) ? digits : ''
}

export const businessName = 'Laado Fashion & Boutique'
export const contactEmail = 'contact@laadoboutique.in'
