(function () {
  var TYPE_LABELS = {
    'like-of': 'curtiu isso',
    'repost-of': 'republicou isso',
    'bookmark-of': 'salvou isso',
    'mention-of': 'mencionou isso'
  };

  function safeUrl(value) {
    if (typeof value !== 'string' || !value) return '';
    try {
      var url = new URL(value, window.location.origin);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
    } catch {
      return '';
    }
  }

  function isSafeUrl(value) {
    return safeUrl(value) !== '';
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function link(href, className, text) {
    var a = el('a', className, text);
    if (isSafeUrl(href)) {
      a.href = href;
      a.target = '_blank';
      a.rel = 'nofollow ugc noopener';
    }
    return a;
  }

  function hostnameOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  }

  function formatDate(raw) {
    if (!raw) return null;
    var date = new Date(raw);
    if (Number.isNaN(date.getTime())) return null;
    return date;
  }

  function mentionDate(mention) {
    return mention.published || mention['wm-received'] || '';
  }

  function renderMention(mention) {
    var author = mention.author || {};
    var content = mention.content || {};
    var name = (author.name && author.name.trim()) || hostnameOf(mention.url) || 'Anônimo';
    var authorUrl = author.url || mention.url;

    var item = el('li', 'webmention');
    var authorRow = el('div', 'webmention-author');

    if (isSafeUrl(author.photo)) {
      var img = el('img');
      img.src = author.photo;
      img.alt = name;
      img.width = 40;
      img.height = 40;
      img.loading = 'lazy';
      authorRow.appendChild(img);
    }

    if (isSafeUrl(authorUrl)) {
      authorRow.appendChild(link(authorUrl, 'p-name u-url', name));
    } else {
      authorRow.appendChild(el('span', 'p-name', name));
    }

    authorRow.appendChild(el('span', 'webmention-type', TYPE_LABELS[mention['wm-property']] || 'respondeu'));

    var date = formatDate(mentionDate(mention));
    if (date) {
      var time = el('time', 'dt-published', date.toLocaleDateString('pt-BR'));
      time.dateTime = date.toISOString();
      authorRow.appendChild(time);
    }

    item.appendChild(authorRow);

    if (content.text) {
      var contentBox = el('div', 'webmention-content');
      contentBox.appendChild(el('p', 'p-content', content.text));
      if (isSafeUrl(mention.url)) {
        contentBox.appendChild(link(mention.url, 'u-url', 'Ver original'));
      }
      item.appendChild(contentBox);
    }

    return item;
  }

  function buildFacepile(mentions, limit) {
    var seen = {};
    var people = [];
    var total = 0;

    mentions.forEach(function (mention) {
      var author = mention.author || {};
      var name = (author.name && author.name.trim()) || hostnameOf(mention.url) || 'Anônimo';
      var authorUrl = safeUrl(author.url) || safeUrl(mention.url);
      var photo = safeUrl(author.photo);
      var key = (authorUrl || name).toLowerCase();

      if (!key || seen[key]) return;
      seen[key] = true;
      total++;

      if (photo && people.length < limit) {
        people.push({name: name, url: authorUrl, photo: photo});
      }
    });

    return {people: people, total: total, remaining: Math.max(0, total - people.length)};
  }

  function renderFacepile(mentions, container) {
    if (!container) return;

    var facepile = buildFacepile(mentions, 10);
    container.replaceChildren();

    if (!facepile.total) {
      container.hidden = true;
      return;
    }
    container.hidden = false;

    var list = el('ul', 'facepile');
    list.setAttribute('aria-label', 'Pessoas que interagiram com este post');

    facepile.people.forEach(function (person) {
      var item = el('li', 'facepile-person');
      var img = el('img');
      img.src = person.photo;
      img.alt = person.name;
      img.width = 32;
      img.height = 32;
      img.loading = 'lazy';
      img.decoding = 'async';

      if (person.url) {
        var a = el('a');
        a.href = person.url;
        a.target = '_blank';
        a.rel = 'nofollow ugc noopener';
        a.appendChild(img);
        item.appendChild(a);
      } else {
        item.appendChild(img);
      }

      list.appendChild(item);
    });

    if (facepile.remaining > 0) {
      var more = el('li', 'facepile-more');
      var count = el('span', null, '+' + facepile.remaining);
      count.setAttribute('aria-hidden', 'true');
      more.appendChild(count);
      more.appendChild(
        el(
          'span',
          'visually-hidden',
          'Mais ' + facepile.remaining + (facepile.remaining === 1 ? ' pessoa' : ' pessoas')
        )
      );
      list.appendChild(more);
    }

    container.appendChild(list);

    var summary =
      facepile.total === 1
        ? '1 pessoa interagiu com este post'
        : facepile.total + ' pessoas interagiram com este post';
    container.appendChild(el('p', 'facepile-summary', summary));
  }

  function render(mentions, list, empty, facepile) {
    list.replaceChildren();
    mentions.forEach(function (mention) {
      list.appendChild(renderMention(mention));
    });
    if (empty) empty.hidden = mentions.length > 0;
    renderFacepile(mentions, facepile);
  }

  async function loadWebmentions() {
    var list = document.getElementById('webmentions-list');
    if (!list) return;

    var empty = document.getElementById('webmentions-empty');
    var facepile = document.getElementById('webmentions-facepile');
    var canonical = document.querySelector('link[rel="canonical"]');
    var target =
      (canonical && canonical.href) || window.location.origin + window.location.pathname.replace(/\/?$/, '/');

    try {
      var response = await fetch(
        'https://webmention.io/api/mentions.jf2?target=' + encodeURIComponent(target) + '&per-page=50'
      );
      if (!response.ok) throw new Error('HTTP ' + response.status);
      var data = await response.json();
      var mentions = (data.children || [])
        .filter(function (mention) {
          return mention && !mention['wm-private'];
        })
        .sort(function (a, b) {
          var ta = Date.parse(mentionDate(a)) || 0;
          var tb = Date.parse(mentionDate(b)) || 0;
          return tb - ta;
        });
      render(mentions, list, empty, facepile);
    } catch (error) {
      // Keep the build-time rendered list when the live request fails.
      console.warn('Failed to load webmentions:', error);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadWebmentions);
  } else {
    loadWebmentions();
  }
})();
