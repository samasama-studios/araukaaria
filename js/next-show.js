(() => {
  const link = document.getElementById('next-show');
  if (!link) return;

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  fetch('data/shows.json')
    .then(response => {
      if (!response.ok) throw new Error(`shows.json: ${response.status}`);
      return response.json();
    })
    .then(shows => {
      const show = shows.filter(item => item.date >= today && item.tickets)
        .sort((a, b) => a.date.localeCompare(b.date))[0];
      if (!show) return;

      const [, month, day] = show.date.split('-');
      const date = `${day} ${MONTHS[month - 1]}`;
      const time = link.querySelector('.next-show-date');
      time.dateTime = show.date;
      time.textContent = date;

      const place = link.querySelector('.next-show-place');
      if (show.venue && show.venue !== 'TBA') {
        const venue = document.createElement('span');
        venue.className = 'next-show-venue';
        venue.textContent = `${show.venue}, `;
        place.append(venue);
      }
      place.append(show.city);

      // solo gigs are marked "(solo)" in shows.json; say so, so nobody expects the full band
      if (/\(solo\)/i.test(show.event)) link.querySelector('.next-show-solo').hidden = false;

      link.href = show.tickets;
      link.setAttribute('aria-label', `Next show: tickets for ${show.event}, ${date}, ${show.city} (opens in a new tab)`);
      link.hidden = false;
    })
    .catch(error => console.error(error));
})();
