import type { FounderProfile } from '../../data/founders';
import { createFounderSocials } from './FounderSocials';

const MAX_DISPLAY_EXPERTISE_TAGS = 4;

export function createFounderDetails(founder: FounderProfile): HTMLElement {
  const details = document.createElement('div');
  details.className = 'team-details';

  if (founder.headline.trim()) {
    const headline = document.createElement('p');
    headline.className = 'team-line';
    const em = document.createElement('em');
    em.textContent = founder.headline;
    headline.append(em);
    details.append(headline);
  }

  if (founder.bio.length > 0) {
    const bioWrap = document.createElement('div');
    bioWrap.className = 'team-bio-group';
    for (const paragraph of founder.bio) {
      const p = document.createElement('p');
      p.className = 'muted team-bio';
      p.textContent = paragraph;
      bioWrap.append(p);
    }
    details.append(bioWrap);
  }

  if (founder.founderStatement?.trim()) {
    const quote = document.createElement('blockquote');
    quote.className = 'team-statement';
    quote.textContent = founder.founderStatement.trim();
    details.append(quote);
  }

  const rawExpertise =
    founder.displayExpertise && founder.displayExpertise.length > 0
      ? founder.displayExpertise
      : founder.expertise;
  const displayExpertise = rawExpertise.slice(0, MAX_DISPLAY_EXPERTISE_TAGS);
  if (displayExpertise.length > 0) {
    const tagsList = document.createElement('ul');
    tagsList.className = 'tag-list team-tags';
    for (const tagText of displayExpertise) {
      const tagLi = document.createElement('li');
      tagLi.className = 'tag team-tag';
      tagLi.textContent = tagText;
      tagsList.append(tagLi);
    }
    details.append(tagsList);
  }

  const socials = createFounderSocials(founder.name, founder.socialLinks);
  if (socials) {
    details.append(socials);
  }

  return details;
}
