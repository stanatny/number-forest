/* English Harbour course covers. Each scene and foreground object is chosen for the lesson. */
(function (root, build) {
  const covers = build();
  if (typeof module === 'object' && module.exports) module.exports = covers;
  else root.EnglishCourseCovers = covers;
})(globalThis, function () {
  'use strict';

  const folders = {
    campus: 'assets/english-roadmap',
    bay: 'assets/preschool/bay-actions',
    card: 'assets/preschool/bay-cards',
    prop: 'assets/preschool/props',
    oasis: 'assets/preschool/oasis-cards',
    story: 'assets/preschool/story',
    reading: 'assets/preschool/reading',
    cover: 'assets/preschool/covers',
    library: 'assets/library/art',
    coast: 'assets/languages',
    maths: 'assets/preschool/forest-studio'
  };

  // The second illustration is a little paper clipping from the story. A single
  // illustration is sufficient when the entire painted scene belongs to this unit.
  const pictures = {
    'en-tiny-table': ['cover/pre-en-10', 'prop/teddy'],
    'en-sock-puppets': ['cover/pre-en-04', 'bay/red-sock'],
    'en-folded-page': ['library/borrowed-shell-1', 'prop/book'],
    'en-kitchen-beat': ['library/rain-song-3', 'prop/spoon'],
    'en-sleepy-laundry': ['cover/pre-en-06', 'prop/basket'],
    'en-puddle-book': ['library/rain-song-1', 'oasis/sketchbook'],
    'en-fruit-post': ['cover/pre-en-09', 'prop/pear'],
    'en-snail-letter': ['reading/zh08-envelope', 'prop/box'],
    'en-rhyme-pockets': ['cover/pre-en-16', 'prop/hat'],
    'en-toy-hotel': ['cover/pre-en-01', 'prop/bed'],
    'en-little-fox-bell': ['cover/pre-en-18', 'prop/bell'],
    'en-sound-gallery': ['library/rain-song-2', 'bay/twig'],
    'en-sound-suitcase': ['cover/pre-en-02', 'card/green-bag'],
    'en-mud-kitchen': ['cover/pre-en-05', 'card/bowl'],
    'en-log-dog': ['story/puppy-arrives'],
    'en-hen-den': ['cover/pre-en-11', 'bay/fence'],
    'en-ship-shop': ['cover/pre-en-03', 'card/yellow-boat'],
    'en-chick-lunch': ['cover/pre-en-24', 'prop/lunchbox'],

    'en-garden-shed': ['harbour/garden'],
    'en-lunch-bell': ['harbour/courtyard', 'prop/bell'],
    'en-games-drawer': ['harbour/games'],
    'en-moon-window': ['bay/bedtime', 'oasis/window'],
    'en-visitor-with-a-bowl': ['story/puppy-drinks', 'card/bowl'],
    'en-chalk-trail': ['bay/road', 'prop/map'],
    'en-bean-journal': ['harbour/garden', 'oasis/sketchbook'],
    'en-saturday-desk': ['harbour/station', 'card/ticket'],

    'en-pool-passes': ['harbour/swimming'],
    'en-badge-making': ['harbour/newsroom', 'coast/badge-bay'],
    'en-shell-picture-story': ['story/shell-rolls', 'prop/shell'],
    'en-quiet-exhibition': ['harbour/museum', 'prop/bell'],
    'en-two-kinds-of-shade': ['harbour/weather', 'card/tree'],
    'en-empty-chair': ['harbour/theatre', 'prop/chair'],
    'en-rainy-replacement': ['library/rain-song-2', 'oasis/umbrella'],
    'en-minute-of-quiet': ['harbour/soundtrail', 'oasis/sketchbook'],

    'en-g3-t1-ferry': ['coast/bay-scene', 'card/yellow-boat'],
    'en-g3-t1-bell': ['harbour/theatre'],
    'en-g3-t1-seeds': ['harbour/garden', 'coast/sprout'],
    'en-g3-t1-path': ['harbour/soundtrail', 'card/pond'],
    'en-g3-t2-notebook': ['harbour/newsroom', 'oasis/sketchbook'],
    'en-g3-t2-sound': ['harbour/soundtrail', 'prop/map'],
    'en-g3-t2-boats': ['library/little-boat-2'],
    'en-g3-t2-station': ['harbour/museum'],

    'en-g4-t1-courtyard': ['harbour/courtyard', 'card/tree'],
    'en-g4-t1-shade': ['harbour/courtyard', 'prop/lunchbox'],
    'en-g4-t1-library': ['harbour/library'],
    'en-g4-t1-workshop': ['harbour/games', 'prop/box'],
    'en-g4-t2-mistakes': ['harbour/museum', 'prop/pencil'],
    'en-g4-t2-two-books': ['harbour/library', 'prop/map'],
    'en-g4-t2-envelopes': ['harbour/postoffice'],
    'en-g4-t2-quiet-room': ['harbour/radio', 'prop/chair'],

    'en-5-autumn-bench': ['harbour/courtyard'],
    'en-5-autumn-soundwalk': ['harbour/soundtrail'],
    'en-5-autumn-substitute': ['harbour/theatre', 'reading/little-grey-bird'],
    'en-5-autumn-seed': ['harbour/garden', 'prop/tin'],
    'en-5-spring-panel': ['harbour/newsroom'],
    'en-5-spring-weather': ['harbour/weather'],
    'en-5-spring-games': ['harbour/games', 'maths/clock'],
    'en-5-spring-fossil': ['harbour/museum', 'prop/shell'],

    'en-6-autumn-footsteps': ['harbour/theatre', 'card/boot'],
    'en-6-autumn-subtitles': ['harbour/newsroom', 'prop/pencil'],
    'en-6-autumn-timetable': ['harbour/station'],
    'en-6-autumn-interview': ['harbour/radio'],
    'en-6-spring-night-reader': ['harbour/library', 'prop/lamp'],
    'en-6-spring-lantern': ['harbour/courtyard', 'prop/lamp'],
    'en-6-spring-publishing': ['harbour/newsroom', 'prop/book'],
    'en-6-spring-open-day': ['campus/primary-school-map', 'prop/map'],

    'pre-en-17': ['cover/pre-en-17'],
    'pre-en-21': ['cover/pre-en-21'],
    'primary-1-book-club': ['harbour/library', 'prop/book'],
    'primary-1-lost-and-found': ['campus/primary-school-map', 'card/blue-bag'],
    'primary-2-a2-key': ['harbour/library', 'card/ticket'],
    'primary-3-reply-to-sam': ['harbour/postoffice', 'card/pen'],
    'primary-3-b1-preliminary': ['harbour/radio', 'card/pen'],
    'primary-5-who-picks-the-books': ['harbour/library', 'oasis/sketchbook'],
    'primary-5-b2-first': ['harbour/newsroom', 'card/pen']
  };
  const painted = {
    'courtyard': ['assets/english-roadmap/covers/courtyard-768-c6136b30820d.webp', 'assets/english-roadmap/covers/courtyard-384-b9ca96b56d6e.webp'],
    'games': ['assets/english-roadmap/covers/games-768-3547ac15e2da.webp', 'assets/english-roadmap/covers/games-384-29177b77c677.webp'],
    'garden': ['assets/english-roadmap/covers/garden-768-b32681178624.webp', 'assets/english-roadmap/covers/garden-384-6b432e510fdf.webp'],
    'library': ['assets/english-roadmap/covers/library-768-593abf1f72b3.webp', 'assets/english-roadmap/covers/library-384-0fd404ed3644.webp'],
    'museum': ['assets/english-roadmap/covers/museum-768-0a7df8fb15f2.webp', 'assets/english-roadmap/covers/museum-384-cfcfdb4e82a5.webp'],
    'newsroom': ['assets/english-roadmap/covers/newsroom-768-1554202017ac.webp', 'assets/english-roadmap/covers/newsroom-384-7600361b7f91.webp'],
    'postoffice': ['assets/english-roadmap/covers/postoffice-768-054b6d6b9028.webp', 'assets/english-roadmap/covers/postoffice-384-ed64592f2595.webp'],
    'radio': ['assets/english-roadmap/covers/radio-768-d43bebd12eee.webp', 'assets/english-roadmap/covers/radio-384-6e80ba2c0041.webp'],
    'soundtrail': ['assets/english-roadmap/covers/soundtrail-768-7e3697fa8c37.webp', 'assets/english-roadmap/covers/soundtrail-384-4c4ff90e2402.webp'],
    'station': ['assets/english-roadmap/covers/station-768-38cff7075fa0.webp', 'assets/english-roadmap/covers/station-384-75d6d584f4d3.webp'],
    'swimming': ['assets/english-roadmap/covers/swimming-768-6f8c3d73d250.webp', 'assets/english-roadmap/covers/swimming-384-838d42dddec9.webp'],
    'theatre': ['assets/english-roadmap/covers/theatre-768-9679a82b38f1.webp', 'assets/english-roadmap/covers/theatre-384-79673c696691.webp'],
    'weather': ['assets/english-roadmap/covers/weather-768-5ebeb2ad02d1.webp', 'assets/english-roadmap/covers/weather-384-9db9ec75927a.webp']
  };
  function asset(key) {
    const [group, name] = key.split('/');
    return group === 'harbour' ? painted[name]?.[0] : folders[group] + '/' + name + '.webp';
  }
  return Object.freeze(Object.fromEntries(Object.entries(pictures).map(([id, [scene, clipping]]) => [
    id, Object.freeze({scene: asset(scene), thumbnail: scene.startsWith('harbour/') ? painted[scene.slice(8)]?.[1] : null, clipping: clipping ? asset(clipping) : null})
  ])));
});
