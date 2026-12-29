import {describe, it, expect} from 'vitest';
import {
  normalizeTag,
  buildTagGroups,
  chunk,
  groupTagsByLetter,
  META_TAGS,
  ALIASES
} from '../../../src/_config/taxonomy/tags-core.js';

describe('normalizeTag', () => {
  it('slugify lowercase the tag', () => {
    expect(normalizeTag('  Minimalismo Digital  ')).toEqual({
      name: 'Minimalismo Digital',
      slug: 'minimalismo-digital'
    });
  });

  it('redirect aliased typos to the canonical tag', () => {
    expect(normalizeTag('fronted')).toEqual({name: 'frontend', slug: 'frontend'});
  });
});

describe('buildTagGroups', () => {
  it('merge case variants into one slug with the most frequent display name', () => {
    const rows = [
      {tag: 'cristianismo', item: 'a'},
      {tag: 'cristianismo', item: 'b'},
      {tag: 'Cristianismo', item: 'c'},
      {tag: 'CRISTIANISMO', item: 'd'}
    ];

    const groups = buildTagGroups(rows);

    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({slug: 'cristianismo', name: 'cristianismo'});
    expect(groups[0].items).toHaveLength(4);
  });

  it('exclude reserved tags (posts, docs, all)', () => {
    const groups = buildTagGroups([
      {tag: 'posts', item: 'a'},
      {tag: 'a11y', item: 'b'}
    ]);

    expect(groups.map(group => group.slug)).toEqual(['a11y']);
  });

  it('exclude meta/format tags from the topic browse', () => {
    const rows = [
      {tag: 'poesia', item: 'a'},
      {tag: 'til', item: 'b'},
      {tag: 'music', item: 'c'}
    ];

    const groups = buildTagGroups(rows);
    expect(groups).toEqual([]);
    expect(META_TAGS).toContain('poesia');
  });

  it('includes 100DaysToOffLoad as a regular topic tag', () => {
    const groups = buildTagGroups([{tag: '100DaysToOffLoad', item: 'a'}]);

    expect(groups.map(group => group.slug)).toEqual(['100daystooffload']);
  });

  it('includes meta tags when generating tag pages', () => {
    const rows = [
      {tag: 'poesia', item: 'a'},
      {tag: 'til', item: 'b'}
    ];

    const groups = buildTagGroups(rows, {includeMeta: true});
    expect(groups.map(group => group.slug)).toEqual(['poesia', 'til']);
  });

  it('still excludes reserved tags when meta tags are included', () => {
    const groups = buildTagGroups(
      [
        {tag: 'posts', item: 'a'},
        {tag: 'poesia', item: 'b'}
      ],
      {includeMeta: true}
    );

    expect(groups.map(group => group.slug)).toEqual(['poesia']);
  });

  it('returns empty array for null or unknown items', () => {
    expect(buildTagGroups(null)).toEqual([]);
  });
});

describe('ALIASES', () => {
  it('keeps the alias target registered', () => {
    expect(ALIASES).toHaveProperty('fronted');
    expect(ALIASES.fronted).toEqual({name: 'frontend', slug: 'frontend'});
  });
});

describe('groupTagsByLetter', () => {
  it('groups tags by initial, ignoring accents and ordering names in pt-BR', () => {
    const tags = [
      {name: 'Ética', slug: 'etica', count: 2},
      {name: 'acessibilidade', slug: 'acessibilidade', count: 5},
      {name: 'Áudio', slug: 'audio', count: 1},
      {name: 'Brasil', slug: 'brasil', count: 3}
    ];

    expect(groupTagsByLetter(tags)).toEqual([
      {letter: 'A', tags: [tags[1], tags[2]]},
      {letter: 'B', tags: [tags[3]]},
      {letter: 'E', tags: [tags[0]]}
    ]);
  });

  it('returns empty array for invalid input', () => {
    expect(groupTagsByLetter(null)).toEqual([]);
    expect(groupTagsByLetter([{name: ''}])).toEqual([]);
  });
});

describe('chunk', () => {
  it('split arrays into fixed-size chunks', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('returns empty array for empty input', () => {
    expect(chunk([], 2)).toEqual([]);
  });
});
