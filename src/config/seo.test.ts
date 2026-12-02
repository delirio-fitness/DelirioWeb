import { structuredDataFaqItems } from '../content';
import { absoluteUrl, faqPageSchema, getSeoDefinition, seoPaths } from './seo';

describe('SEO route definitions', () => {
  it('contains only canonical, route-specific public SEO pages', () => {
    expect(seoPaths).toEqual(expect.arrayContaining([
      '/',
      '/support',
    ]));
    expect(seoPaths).not.toContain('/app');
  });

  it('keeps campaign variants on the homepage canonical and legal pages out of the index', () => {
    expect(getSeoDefinition('/').canonicalPath).toBe('/');
    expect(getSeoDefinition('/ai-fitness-coach/').canonicalPath).toBe('/');
    expect(getSeoDefinition('/terms-of-service').robots).toBe('noindex,follow');
    expect(absoluteUrl(getSeoDefinition('/').imagePath)).toBe('https://delirio.fit/og-image.png');
  });

  it('describes the home page with the current positioning', () => {
    const home = getSeoDefinition('/');
    expect(home.title).toMatch(/ai personal trainer/i);
    expect(home.description).toMatch(/^Delirio is your AI personal trainer\./);
    const app = home.schema.find((schema) => schema['@type'] === 'SoftwareApplication');
    expect(app?.description).toMatch(/^Delirio is your AI personal trainer\./);
    expect(JSON.stringify(home)).not.toMatch(/fitness coach for adaptive|pose estimation|\$30\/month|\$15 per month/i);
  });

  /** The FAQ JSON-LD is generated, not typed: it carries exactly the flagged content items. */
  it('builds the FAQ structured data from the content layer', () => {
    expect(getSeoDefinition('/').schema).toContain(faqPageSchema);
    expect(faqPageSchema.mainEntity.map(({ name }) => name))
      .toEqual(structuredDataFaqItems.map(({ question }) => question));
    expect(JSON.stringify(faqPageSchema)).toContain('$4.99 a month or $29.99 a year');
  });
});
