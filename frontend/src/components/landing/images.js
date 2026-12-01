// Landing-page imagery.
//
// The user supplied six ChatGPT shared images for the landing page.
// Their share pages (chatgpt.com/s/...) only expose temporary blob URLs,
// so the images were downloaded and are served locally from
// frontend/public/images/ — no external image URLs are used anywhere.
//
// Shared links (all six downloaded locally):
//  1. https://chatgpt.com/s/i_6b0f03b125948191a1290c9bce71fd24
//  2. https://chatgpt.com/s/i_6b0f03c663dc8191967492f352db873e
//  3. https://chatgpt.com/s/i_6b0f03d1e31c8191b92e2f73af7fe7f8
//  4. https://chatgpt.com/s/i_6b0f040542608191ad5ef46a2183f7b7
//  5. https://chatgpt.com/s/i_6b0f041f9be88191ad21ff14ec8bcb26
//  6. https://chatgpt.com/s/i_6b0f047820248191bc8a961fb0e3fe95
export const CHATGPT_SHARED_IMAGES = [
  'https://chatgpt.com/s/i_6b0f03b125948191a1290c9bce71fd24',
  'https://chatgpt.com/s/i_6b0f03c663dc8191967492f352db873e',
  'https://chatgpt.com/s/i_6b0f03d1e31c8191b92e2f73af7fe7f8',
  'https://chatgpt.com/s/i_6b0f040542608191ad5ef46a2183f7b7',
  'https://chatgpt.com/s/i_6b0f041f9be88191ad21ff14ec8bcb26',
  'https://chatgpt.com/s/i_6b0f047820248191bc8a961fb0e3fe95',
]

// Featured Food product cards (local user images, in /images/).
export const FOOD_IMAGES = {
  samosa: {
    src: '/images/samosa.jpg',
    alt: 'Three golden crispy samosas on a brass plate with green and red chutney',
  },
  burger: {
    src: '/images/veg-burger.jpg',
    alt: 'Veg burger with melted cheese and veg patty in a toasted brioche bun',
  },
  coffee: {
    src: '/images/cold-coffee.jpg',
    alt: 'Tall glass of iced cold coffee on a light-blue background',
  },
  sandwich: {
    src: '/images/paneer-sandwich.jpg',
    alt: 'Two grilled paneer sandwiches on a wooden board with green chutney',
  },
}

// Hero dashboard mockup food card — close-up stacked grilled paneer sandwich.
export const HERO_FOOD_IMAGE = {
  src: '/images/paneer-sandwich-closeup.jpg',
  alt: 'Close-up of stacked grilled paneer sandwiches with spiced paneer filling',
}

// Benefits section side image — iced coffee with a croissant, the break-time visual.
export const CAFETERIA_IMAGE = {
  src: '/images/cold-coffee-cafe.jpg',
  alt: 'Tall glass of iced coffee with a croissant, coffee beans and milk',
}
