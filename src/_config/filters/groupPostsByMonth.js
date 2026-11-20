import {DateTime} from 'luxon';

export const groupPostsByMonth = posts => {
  const grouped = {};

  posts.forEach(post => {
    const postDate = post.date || post.data.date;
    let dt;
    if (typeof postDate === 'string') {
      dt = DateTime.fromISO(postDate, {zone: 'utc'});
    } else {
      dt = DateTime.fromJSDate(postDate, {zone: 'utc'});
    }
    const monthYear = dt.setLocale('pt-BR').toFormat('MMMM yyyy');
    if (!grouped[monthYear]) {
      grouped[monthYear] = [];
    }
    grouped[monthYear].push(post);
  });
  return Object.entries(grouped)
    .map(([monthYear, posts]) => ({monthYear, posts}))
    .sort((a, b) => {
      const dateA = a.posts[0].date || a.posts[0].data.date;
      const dateB = b.posts[0].date || b.posts[0].data.date;
      return new Date(dateB) - new Date(dateA);
    });
};
