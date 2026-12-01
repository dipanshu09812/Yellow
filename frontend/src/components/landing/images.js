// Landing-page imagery.
//
// The user supplied three ChatGPT shared images to use on the landing page.
// Their share pages (chatgpt.com/s/...) do not expose a direct image URL, so
// until the direct image URLs / descriptions arrive, the landing page uses
// the Unsplash fallbacks below. To swap in a user image, replace the
// `src` of the matching entry with its direct URL and update `alt` to match
// what the image actually shows — no other file needs to change.
//
// Shared links (pending direct URLs):
//  1. https://chatgpt.com/s/i_6b0f03b125948191a1290c9bce71fd24
//  2. https://chatgpt.com/s/i_6b0f03c663dc8191967492f352db873e
//  3. https://chatgpt.com/s/i_6b0f03d1e31c8191b92e2f73af7fe7f8
//  4. https://chatgpt.com/s/i_6b0f040542608191ad5ef46a2183f7b7
//  5. https://chatgpt.com/s/i_6b0f041f9be88191ad21ff14ec8bcb26
//  6. https://chatgpt.com/s/i_6b0f047820248191bc8a961fb0e3fe95
// Intended placement: product cards (Featured Food) first — each image matched
// to the closest food/product it shows — plus hero / benefits as appropriate.
// There are six images and four product cards, so the extra images fit the
// hero food card and the benefits image once their content is known.
export const CHATGPT_SHARED_IMAGES = [
  'https://chatgpt.com/s/i_6b0f03b125948191a1290c9bce71fd24',
  'https://chatgpt.com/s/i_6b0f03c663dc8191967492f352db873e',
  'https://chatgpt.com/s/i_6b0f03d1e31c8191b92e2f73af7fe7f8',
  'https://chatgpt.com/s/i_6b0f040542608191ad5ef46a2183f7b7',
  'https://chatgpt.com/s/i_6b0f041f9be88191ad21ff14ec8bcb26',
  'https://chatgpt.com/s/i_6b0f047820248191bc8a961fb0e3fe95',
]

export const FOOD_IMAGES = {
  samosa: {
    src: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&q=80&auto=format&fit=crop',
    alt: 'Crispy samosa with chutney',
  },
  burger: {
    src: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80&auto=format&fit=crop',
    alt: 'Veg burger with cheese',
  },
  coffee: {
    src: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80&auto=format&fit=crop',
    alt: 'Cold coffee in a glass',
  },
  sandwich: {
    src: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&q=80&auto=format&fit=crop',
    alt: 'Grilled paneer sandwich',
  },
}

export const CAFETERIA_IMAGE = {
  src: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80&auto=format&fit=crop',
  alt: 'Students enjoying food together in a campus cafeteria',
}
