const phone = (import.meta.env.VITE_CONTACT_PHONE || '').trim();
const email = (import.meta.env.VITE_CONTACT_EMAIL || '').trim();
export const CONTACT = {
  address: (import.meta.env.VITE_CONTACT_ADDRESS || '').trim(),
  phone, phoneHref: phone ? 'tel:' + phone.replace(/[^+0-9]/g, '') : '',
  email, emailHref: email ? 'mailto:' + email : '',
};
