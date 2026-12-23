export const DEFAULT_CONTACT = {
  email: 'sicksaintofficial@gmail.com',
  whatsappNumber: '03165163794',
  whatsappUrl: 'https://wa.me/923165163794',
  instagramUrl: 'https://www.instagram.com/sicksaintofficial/',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61597559746539',
};

export function getContactChannels(settings = {}) {
  const email = settings.contact_email || DEFAULT_CONTACT.email;
  const whatsappNumber = settings.whatsapp_number || DEFAULT_CONTACT.whatsappNumber;
  const whatsappUrl = settings.whatsapp_url || DEFAULT_CONTACT.whatsappUrl;
  const instagramUrl = settings.socials?.instagram || DEFAULT_CONTACT.instagramUrl;
  const facebookUrl = settings.socials?.facebook || DEFAULT_CONTACT.facebookUrl;

  return [
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      sub: whatsappNumber,
      href: whatsappUrl,
      external: true,
    },
    {
      key: 'instagram',
      label: 'Instagram',
      sub: '@sicksaintofficial',
      href: instagramUrl,
      external: true,
    },
    {
      key: 'facebook',
      label: 'Facebook',
      sub: 'SICKSAINT',
      href: facebookUrl,
      external: true,
    },
    {
      key: 'email',
      label: 'Email',
      sub: email,
      href: `mailto:${email}`,
      external: false,
    },
  ];
}
