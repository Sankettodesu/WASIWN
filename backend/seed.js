require('dotenv').config();
const db = require('./db/database');

console.log('🌱 Seeding database...');

// Clear existing data
db.exec('DELETE FROM characters; DELETE FROM anime; DELETE FROM merch;');

// Sample Anime
const animeList = [
  {
    title: 'Attack on Titan',
    description: 'Humanity lives inside cities surrounded by enormous walls due to the Titans, gigantic humanoid creatures who devour humans seemingly without reason.',
    cover_image: 'https://cdn.myanimelist.net/images/anime/10/47347.jpg',
    banner_image: 'https://artworks.thetvdb.com/banners/fanart/original/289590-1.jpg',
    genres: JSON.stringify(['Action', 'Drama', 'Fantasy']),
    episodes: 87,
    status: 'Completed',
    year: 2013,
    studio: 'MAPPA',
    avg_rating: 9.0,
    rating_count: 50000
  },
  {
    title: 'Demon Slayer',
    description: 'A young boy becomes a demon slayer after his family is slaughtered and his sister is turned into a demon.',
    cover_image: 'https://cdn.myanimelist.net/images/anime/1286/99889.jpg',
    banner_image: 'https://artworks.thetvdb.com/banners/fanart/original/355088-1.jpg',
    genres: JSON.stringify(['Action', 'Adventure', 'Supernatural']),
    episodes: 44,
    status: 'Ongoing',
    year: 2019,
    studio: 'ufotable',
    avg_rating: 8.7,
    rating_count: 45000
  },
  {
    title: 'Fullmetal Alchemist: Brotherhood',
    description: 'Two brothers search for a Philosopher\'s Stone after an attempt to revive their deceased mother goes wrong.',
    cover_image: 'https://cdn.myanimelist.net/images/anime/1223/96541.jpg',
    banner_image: 'https://artworks.thetvdb.com/banners/fanart/original/83322-3.jpg',
    genres: JSON.stringify(['Action', 'Adventure', 'Drama', 'Fantasy']),
    episodes: 64,
    status: 'Completed',
    year: 2009,
    studio: 'Bones',
    avg_rating: 9.2,
    rating_count: 60000
  },
  {
    title: 'Your Name',
    description: 'Two strangers find themselves linked in a bizarre way, switching bodies between each other.',
    cover_image: 'https://cdn.myanimelist.net/images/anime/5/87048.jpg',
    banner_image: 'https://artworks.thetvdb.com/banners/fanart/original/323073-1.jpg',
    genres: JSON.stringify(['Romance', 'Drama', 'Fantasy']),
    episodes: 1,
    status: 'Completed',
    year: 2016,
    studio: 'CoMix Wave Films',
    avg_rating: 9.0,
    rating_count: 55000
  },
  {
    title: 'Jujutsu Kaisen',
    description: 'A boy swallows a cursed talisman — the finger of a demon — and becomes cursed himself. He enters a shaman school to be able to locate the demon\'s other body parts.',
    cover_image: 'https://cdn.myanimelist.net/images/anime/1171/109222.jpg',
    banner_image: 'https://artworks.thetvdb.com/banners/fanart/original/392103-1.jpg',
    genres: JSON.stringify(['Action', 'Supernatural', 'Horror']),
    episodes: 48,
    status: 'Ongoing',
    year: 2020,
    studio: 'MAPPA',
    avg_rating: 8.8,
    rating_count: 42000
  },
  {
    title: 'One Piece',
    description: 'A young man with rubber powers sets out on an adventure to find the world\'s greatest treasure and become King of the Pirates.',
    cover_image: 'https://cdn.myanimelist.net/images/anime/6/73245.jpg',
    banner_image: 'https://artworks.thetvdb.com/banners/fanart/original/81797-2.jpg',
    genres: JSON.stringify(['Action', 'Adventure', 'Comedy', 'Fantasy']),
    episodes: 1000,
    status: 'Ongoing',
    year: 1999,
    studio: 'Toei Animation',
    avg_rating: 8.9,
    rating_count: 70000
  },
  {
    title: 'Spirited Away',
    description: 'A girl finds herself in a strange world of spirits and must work to free herself and her parents.',
    cover_image: 'https://cdn.myanimelist.net/images/anime/6/79597.jpg',
    banner_image: 'https://artworks.thetvdb.com/banners/fanart/original/36887-1.jpg',
    genres: JSON.stringify(['Adventure', 'Fantasy', 'Supernatural']),
    episodes: 1,
    status: 'Completed',
    year: 2001,
    studio: 'Studio Ghibli',
    avg_rating: 8.9,
    rating_count: 48000
  },
  {
    title: 'Naruto',
    description: 'A young ninja dreams of becoming Hokage, the leader of his village, while hiding a dark power within him.',
    cover_image: 'https://cdn.myanimelist.net/images/anime/13/17405.jpg',
    banner_image: 'https://artworks.thetvdb.com/banners/fanart/original/78857-1.jpg',
    genres: JSON.stringify(['Action', 'Adventure', 'Comedy', 'Supernatural']),
    episodes: 220,
    status: 'Completed',
    year: 2002,
    studio: 'Pierrot',
    avg_rating: 8.3,
    rating_count: 65000
  }
];

const insertAnime = db.prepare(`
  INSERT INTO anime (title, description, cover_image, banner_image, genres, episodes, status, year, studio, avg_rating, rating_count)
  VALUES (@title, @description, @cover_image, @banner_image, @genres, @episodes, @status, @year, @studio, @avg_rating, @rating_count)
`);

const insertManyAnime = db.transaction((list) => {
  for (const a of list) insertAnime.run(a);
});

insertManyAnime(animeList);
console.log(`✅ Inserted ${animeList.length} anime`);

// Sample Characters
const characterData = [
  { anime_id: 1, name: 'Eren Yeager', role: 'Main', description: 'The determined protagonist who seeks freedom.', image: 'https://cdn.myanimelist.net/images/characters/10/216895.jpg' },
  { anime_id: 1, name: 'Mikasa Ackerman', role: 'Main', description: 'Loyal and powerful soldier.', image: 'https://cdn.myanimelist.net/images/characters/9/215563.jpg' },
  { anime_id: 1, name: 'Levi Ackerman', role: 'Supporting', description: 'Humanity\'s strongest soldier.', image: 'https://cdn.myanimelist.net/images/characters/2/241413.jpg' },
  { anime_id: 2, name: 'Tanjiro Kamado', role: 'Main', description: 'Kind-hearted demon slayer with water breathing.', image: 'https://cdn.myanimelist.net/images/characters/6/332498.jpg' },
  { anime_id: 2, name: 'Nezuko Kamado', role: 'Main', description: 'Tanjiro\'s demon sister with a gentle heart.', image: 'https://cdn.myanimelist.net/images/characters/4/332477.jpg' },
  { anime_id: 3, name: 'Edward Elric', role: 'Main', description: 'The Fullmetal Alchemist who seeks the Philosopher\'s Stone.', image: 'https://cdn.myanimelist.net/images/characters/12/210773.jpg' },
  { anime_id: 3, name: 'Roy Mustang', role: 'Supporting', description: 'The Flame Alchemist with great ambitions.', image: 'https://cdn.myanimelist.net/images/characters/10/210776.jpg' },
  { anime_id: 5, name: 'Yuji Itadori', role: 'Main', description: 'A high schooler who becomes host to a powerful curse.', image: 'https://cdn.myanimelist.net/images/characters/8/398800.jpg' },
  { anime_id: 5, name: 'Gojo Satoru', role: 'Supporting', description: 'The most powerful jujutsu sorcerer.', image: 'https://cdn.myanimelist.net/images/characters/9/400008.jpg' },
  { anime_id: 6, name: 'Monkey D. Luffy', role: 'Main', description: 'Rubber-powered pirate captain aiming to be King of Pirates.', image: 'https://cdn.myanimelist.net/images/characters/9/310307.jpg' },
];

const insertChar = db.prepare(`
  INSERT INTO characters (anime_id, name, role, image, description) VALUES (@anime_id, @name, @role, @image, @description)
`);
const insertManyChars = db.transaction((list) => { for (const c of list) insertChar.run(c); });
insertManyChars(characterData);
console.log(`✅ Inserted ${characterData.length} characters`);

// Sample Merch
const merchandiseData = [
  { name: 'Attack on Titan Survey Corps Hoodie', description: 'Official Survey Corps emblem hoodie', price: 49.99, image: 'https://m.media-amazon.com/images/I/71nSEkVETVL._AC_SX522_.jpg', category: 'Clothing', anime_id: 1, character_id: null, stock: 50 },
  { name: 'Levi Ackerman Figure', description: '1/7 scale detailed figure', price: 89.99, image: 'https://m.media-amazon.com/images/I/71XuZm0NCEL._AC_SX522_.jpg', category: 'Figure', anime_id: 1, character_id: 3, stock: 20 },
  { name: 'Demon Slayer Tanjiro Water Breathing Poster', description: 'High quality art poster, A2 size', price: 14.99, image: 'https://m.media-amazon.com/images/I/81vA-CIOOXL._AC_SX522_.jpg', category: 'Poster', anime_id: 2, character_id: 4, stock: 100 },
  { name: 'Nezuko Bamboo Keychain', description: 'Adorable Nezuko keychain with bamboo', price: 9.99, image: 'https://m.media-amazon.com/images/I/71MXZjFx28L._AC_SX522_.jpg', category: 'Accessory', anime_id: 2, character_id: 5, stock: 200 },
  { name: 'FMA Brotherhood Edward Elric Plush', description: 'Soft 30cm plush toy', price: 24.99, image: 'https://m.media-amazon.com/images/I/71AvC3GXPWL._AC_SX522_.jpg', category: 'Plush', anime_id: 3, character_id: 6, stock: 75 },
  { name: 'Gojo Satoru Infinity T-Shirt', description: 'Premium cotton tee with iconic six eyes design', price: 29.99, image: 'https://m.media-amazon.com/images/I/71Hn7z8gJPL._AC_SX522_.jpg', category: 'Clothing', anime_id: 5, character_id: 9, stock: 60 },
  { name: 'One Piece Straw Hat', description: 'Replica of Luffy\'s iconic straw hat', price: 19.99, image: 'https://m.media-amazon.com/images/I/71cT0iV0vdL._AC_SX522_.jpg', category: 'Accessory', anime_id: 6, character_id: 10, stock: 150 },
  { name: 'Spirited Away Totoro Mug', description: 'Studio Ghibli official ceramic mug', price: 18.99, image: 'https://m.media-amazon.com/images/I/71pVtnzpqdL._AC_SX522_.jpg', category: 'Homeware', anime_id: 7, character_id: null, stock: 80 },
];

const insertMerch = db.prepare(`
  INSERT INTO merch (name, description, price, image, category, anime_id, character_id, stock)
  VALUES (@name, @description, @price, @image, @category, @anime_id, @character_id, @stock)
`);
const insertManyMerch = db.transaction((list) => { for (const m of list) insertMerch.run(m); });
insertManyMerch(merchandiseData);
console.log(`✅ Inserted ${merchandiseData.length} merchandise items`);

console.log('🎉 Database seeded successfully!');
process.exit(0);