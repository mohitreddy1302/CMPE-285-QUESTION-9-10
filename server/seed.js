const db = require('./db');
const { resolvePosterUrl, isRealPoster } = require('./lib/resolve-poster');

function slug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const movies = [
  { title: 'The Shawshank Redemption', year: 1994, genre: 'Drama', description: 'Two imprisoned men bond over years, finding solace and redemption through acts of common decency.' },
  { title: 'The Godfather', year: 1972, genre: 'Drama', description: 'The aging patriarch of an organized crime dynasty transfers control to his reluctant son.' },
  { title: 'The Dark Knight', year: 2008, genre: 'Action', description: 'Batman faces the Joker, a criminal mastermind who plunges Gotham into anarchy.' },
  { title: 'Pulp Fiction', year: 1994, genre: 'Thriller', description: 'Interconnected stories of crime, redemption, and pop culture in Los Angeles.' },
  { title: 'Forrest Gump', year: 1994, genre: 'Drama', description: 'A kind-hearted man unwittingly influences major historical events through decades of American life.' },
  { title: 'Inception', year: 2010, genre: 'Sci-Fi', description: 'A thief who steals secrets through dreams is offered a chance at redemption via inception.' },
  { title: 'The Matrix', year: 1999, genre: 'Sci-Fi', description: 'A hacker discovers reality is a simulation and joins rebels fighting its controllers.' },
  { title: 'Goodfellas', year: 1990, genre: 'Drama', description: 'The rise and fall of Henry Hill in the New York mob from the 1950s to the 1980s.' },
  { title: 'Fight Club', year: 1999, genre: 'Drama', description: 'An insomniac office worker forms an underground fight club that spirals out of control.' },
  { title: 'Interstellar', year: 2014, genre: 'Sci-Fi', description: 'Explorers travel through a wormhole in search of a new home for humanity.' },
  { title: 'Parasite', year: 2019, genre: 'Thriller', description: 'A poor family schemes to become employed by a wealthy household with unexpected consequences.' },
  { title: 'Get Out', year: 2017, genre: 'Horror', description: 'A young Black man uncovers disturbing secrets when he visits his white girlfriend\'s family estate.' },
  { title: 'Hereditary', year: 2018, genre: 'Horror', description: 'A family unravels terrifying secrets after the death of their secretive grandmother.' },
  { title: 'La La Land', year: 2016, genre: 'Romance', description: 'A jazz pianist and an aspiring actress fall in love while pursuing their dreams in Los Angeles.' },
  { title: 'Mad Max: Fury Road', year: 2015, genre: 'Action', description: 'In a post-apocalyptic wasteland, Max helps rebels flee a tyrannical warlord.' },
  { title: 'Whiplash', year: 2014, genre: 'Drama', description: 'A driven drummer faces brutal mentorship from a ruthless conservatory instructor.' },
  { title: 'The Grand Budapest Hotel', year: 2014, genre: 'Comedy', description: 'The adventures of a legendary concierge and his protégé at a famous European hotel.' },
  { title: 'Arrival', year: 2016, genre: 'Sci-Fi', description: 'A linguist is recruited to communicate with extraterrestrial visitors arriving on Earth.' },
  { title: 'Ex Machina', year: 2014, genre: 'Sci-Fi', description: 'A programmer is invited to administer the Turing test to an advanced humanoid AI.' },
  { title: 'Her', year: 2013, genre: 'Romance', description: 'A lonely writer develops an unlikely relationship with an operating system designed to meet his every need.' },
  { title: 'Blade Runner 2049', year: 2017, genre: 'Sci-Fi', description: 'A young blade runner uncovers a long-buried secret that could plunge society into chaos.' },
  { title: 'Everything Everywhere All at Once', year: 2022, genre: 'Sci-Fi', description: 'A laundromat owner is swept into a multiverse adventure to save existence from destruction.' },
  { title: 'The Lighthouse', year: 2019, genre: 'Horror', description: 'Two lighthouse keepers descend into madness while isolated on a remote New England island.' },
  { title: 'Midsommar', year: 2019, genre: 'Horror', description: 'A couple travels to a Swedish festival that turns increasingly sinister in broad daylight.' },
  { title: 'Portrait of a Lady on Fire', year: 2019, genre: 'Romance', description: 'An artist is commissioned to paint a wedding portrait of a young woman on a remote island.' },
  { title: 'Moonlight', year: 2016, genre: 'Drama', description: 'A young Black man grapples with identity and sexuality across three defining chapters of his life.' },
  { title: 'Nomadland', year: 2020, genre: 'Drama', description: 'A woman embarks on a journey through the American West living as a van-dwelling nomad.' },
  { title: 'The Revenant', year: 2015, genre: 'Drama', description: 'A frontiersman on a fur trading expedition fights for survival after being mauled by a bear.' },
  { title: '1917', year: 2019, genre: 'Drama', description: 'Two British soldiers race against time to deliver a message that could save hundreds of lives.' },
  { title: 'Dunkirk', year: 2017, genre: 'Drama', description: 'Allied soldiers from Belgium, Britain, and France are surrounded by the German army and evacuated.' },
  { title: 'Tenet', year: 2020, genre: 'Sci-Fi', description: 'A secret agent manipulates the flow of time to prevent World War III.' },
  { title: 'Oppenheimer', year: 2023, genre: 'Drama', description: 'The story of American scientist J. Robert Oppenheimer and his role in developing the atomic bomb.' },
  { title: 'Barbie', year: 2023, genre: 'Comedy', description: 'Barbie suffers a crisis that leads her to question her world and her existence.' },
  { title: 'Spider-Man: Into the Spider-Verse', year: 2018, genre: 'Animation', description: 'Teen Miles Morales becomes Spider-Man and meets heroes from parallel dimensions.' },
  { title: 'Coco', year: 2017, genre: 'Animation', description: 'A young musician journeys to the Land of the Dead to uncover his family\'s forgotten legacy.' },
  { title: 'Soul', year: 2020, genre: 'Animation', description: 'A middle-school band teacher gets a chance to reunite his soul and body after a near-death experience.' },
  { title: 'Up', year: 2009, genre: 'Animation', description: 'An elderly widower ties thousands of balloons to his house and flies to South America.' },
  { title: 'WALL-E', year: 2008, genre: 'Animation', description: 'A waste-collecting robot on a deserted Earth falls in love and follows love into space.' },
  { title: 'Finding Nemo', year: 2003, genre: 'Animation', description: 'A clownfish searches the ocean for his son who was captured by divers.' },
  { title: 'The Incredibles', year: 2004, genre: 'Animation', description: 'A family of undercover superheroes is forced into action to save the world.' },
  { title: 'Ratatouille', year: 2007, genre: 'Animation', description: 'A rat who can cook teams up with a young kitchen worker at a famous Paris restaurant.' },
  { title: 'Inside Out', year: 2015, genre: 'Animation', description: 'Young Riley\'s emotions guide her through a difficult move to a new city.' },
  { title: 'Toy Story', year: 1995, genre: 'Animation', description: 'A cowboy doll is threatened when a new spaceman figure becomes his owner\'s favorite toy.' },
  { title: 'Spirited Away', year: 2001, genre: 'Animation', description: 'A girl wanders into a world ruled by gods, witches, and spirits where humans are changed.' },
  { title: 'Princess Mononoke', year: 1997, genre: 'Animation', description: 'A prince becomes involved in a struggle between forest gods and humans exploiting resources.' },
  { title: 'Akira', year: 1988, genre: 'Animation', description: 'A secret military project endangers Neo-Tokyo when it turns a biker gang member into a psychic.' },
  { title: 'Your Name', year: 2016, genre: 'Animation', description: 'Two teenagers share a profound connection after discovering they are swapping bodies.' },
  { title: 'A Silent Voice', year: 2016, genre: 'Animation', description: 'A former bully seeks redemption by reconnecting with the deaf girl he tormented in school.' },
  { title: 'Grave of the Fireflies', year: 1988, genre: 'Animation', description: 'Two siblings struggle to survive in Japan during the final months of World War II.' },
  { title: 'Howl\'s Moving Castle', year: 2004, genre: 'Animation', description: 'A young woman cursed with old age finds refuge in a walking castle owned by a wizard.' },
  { title: 'Nausicaä of the Valley of the Wind', year: 1984, genre: 'Animation', description: 'A princess fights to restore balance between warring kingdoms and a toxic jungle.' },
  { title: 'Castle in the Sky', year: 1986, genre: 'Animation', description: 'A young boy and girl search for a legendary floating castle while pursued by pirates and agents.' },
  { title: 'Neon Genesis Evangelion: The End of Evangelion', year: 1997, genre: 'Animation', description: 'The apocalyptic conclusion to the Evangelion saga as humanity faces final judgment.' },
  { title: 'Ghost in the Shell', year: 1995, genre: 'Animation', description: 'A cyborg policewoman hunts a mysterious hacker in a futuristic Japan.' },
  { title: 'Paprika', year: 2006, genre: 'Animation', description: 'A research psychologist uses a device that allows therapists to enter patients\' dreams.' },
  { title: 'Perfect Blue', year: 1997, genre: 'Animation', description: 'A pop singer turned actress loses grip on reality as she is stalked by an obsessed fan.' },
  { title: 'Tokyo Story', year: 1953, genre: 'Drama', description: 'An elderly couple travel to Tokyo to visit their grown children who have little time for them.' },
  { title: 'Seven Samurai', year: 1954, genre: 'Action', description: 'Farmers hire seven ronin to defend their village from bandits.' },
  { title: 'Rashomon', year: 1950, genre: 'Drama', description: 'A heinous crime and its aftermath are recalled from differing points of view.' },
  { title: 'Ikiru', year: 1952, genre: 'Drama', description: 'A bureaucrat with terminal cancer seeks meaning in his final days.' },
  { title: 'High and Low', year: 1963, genre: 'Thriller', description: 'An executive faces a moral crisis when kidnappers target the wrong child.' },
  { title: 'Yojimbo', year: 1961, genre: 'Action', description: 'A ronin arrives in a town divided by two criminal gangs and plays them against each other.' },
  { title: 'Ran', year: 1985, genre: 'Drama', description: 'An aging warlord divides his kingdom among his three sons, unleashing betrayal and chaos.' },
  { title: 'Kagemusha', year: 1980, genre: 'Drama', description: 'A petty thief is hired to impersonate a dying warlord to keep the clan united.' },
  { title: 'Dersu Uzala', year: 1975, genre: 'Drama', description: 'A Russian explorer befriends a Goldi hunter in the Siberian wilderness.' },
  { title: 'Dreams', year: 1990, genre: 'Drama', description: 'A series of eight vignettes based on the director\'s own dreams and nightmares.' },
  { title: 'Schindler\'s List', year: 1993, genre: 'Drama', description: 'A German industrialist saves over a thousand Jewish refugees during the Holocaust.' },
  { title: 'Saving Private Ryan', year: 1998, genre: 'Drama', description: 'After D-Day, a squad is sent behind enemy lines to retrieve a paratrooper whose brothers were killed.' },
  { title: 'Empire of the Sun', year: 1987, genre: 'Drama', description: 'A young British boy survives World War II in a Japanese internment camp in Shanghai.' },
  { title: 'A.I. Artificial Intelligence', year: 2001, genre: 'Sci-Fi', description: 'A highly advanced robotic boy longs to become real so he can regain his human mother\'s love.' },
  { title: 'Munich', year: 2005, genre: 'Thriller', description: 'Israeli agents track down those responsible for the Munich Olympics massacre.' },
  { title: 'Lincoln', year: 2012, genre: 'Drama', description: 'President Abraham Lincoln pursues passage of the Thirteenth Amendment during the Civil War.' },
  { title: 'Bridge of Spies', year: 2015, genre: 'Thriller', description: 'An American lawyer negotiates the exchange of a captured U-2 pilot during the Cold War.' },
  { title: 'The Post', year: 2017, genre: 'Drama', description: 'Publishers of The Washington Post risk prison to publish the Pentagon Papers.' },
  { title: 'Catch Me If You Can', year: 2002, genre: 'Drama', description: 'A skilled con artist poses as a pilot, doctor, and lawyer while pursued by an FBI agent.' },
  { title: 'Indiana Jones and the Raiders of the Lost Ark', year: 1981, genre: 'Action', description: 'Archaeologist Indiana Jones races Nazis to find the biblical Ark of the Covenant.' },
  { title: 'Jurassic Park', year: 1993, genre: 'Sci-Fi', description: 'Scientists clone dinosaurs for a theme park that goes catastrophically wrong.' },
  { title: 'E.T. the Extra-Terrestrial', year: 1982, genre: 'Sci-Fi', description: 'A troubled child befriends a stranded alien and helps him return home.' },
  { title: 'Close Encounters of the Third Kind', year: 1977, genre: 'Sci-Fi', description: 'Electrician Roy Neary becomes obsessed with UFOs after a close encounter.' },
  { title: '2001: A Space Odyssey', year: 1968, genre: 'Sci-Fi', description: 'Humanity\'s evolution is guided by a mysterious monolith from the dawn of man to deep space.' },
  { title: 'Dr. Strangelove', year: 1964, genre: 'Comedy', description: 'An insane general triggers a path to nuclear holocaust that a war room tries to stop.' },
  { title: 'Full Metal Jacket', year: 1987, genre: 'Drama', description: 'Marine recruits endure brutal training and the horrors of the Vietnam War.' },
  { title: 'Eyes Wide Shut', year: 1999, genre: 'Thriller', description: 'A Manhattan doctor embarks on a surreal, erotic night-long odyssey after his wife\'s confession.' },
  { title: 'A Clockwork Orange', year: 1971, genre: 'Sci-Fi', description: 'In a dystopian future, a charismatic delinquent undergoes experimental rehabilitation.' },
  { title: 'Barry Lyndon', year: 1975, genre: 'Drama', description: 'An Irish rogue climbs the social ladder through charm, wit, and ruthlessness in 18th-century Europe.' },
  { title: 'The Shining', year: 1980, genre: 'Horror', description: 'A family heads to an isolated hotel for the winter where a sinister presence influences the father.' },
  { title: 'Paths of Glory', year: 1957, genre: 'Drama', description: 'After a failed attack, French soldiers face court-martial for cowardice in World War I.' },
  { title: 'Spartacus', year: 1960, genre: 'Action', description: 'The slave Spartacus leads a violent revolt against the decadent Roman Republic.' },
  { title: 'Lolita', year: 1962, genre: 'Drama', description: 'A middle-aged professor becomes obsessed with a teenage girl in postwar America.' },
  { title: 'Citizen Kane', year: 1941, genre: 'Drama', description: 'Reporters scramble to discover the meaning of a newspaper magnate\'s final word: Rosebud.' },
  { title: 'Casablanca', year: 1942, genre: 'Romance', description: 'A cynical expatriate must choose between love and helping his former lover escape Nazis.' },
  { title: 'Sunset Boulevard', year: 1950, genre: 'Drama', description: 'A screenwriter is drawn into the delusional world of a faded silent-film star.' },
  { title: 'Vertigo', year: 1958, genre: 'Thriller', description: 'A retired detective with acrophobia becomes obsessed with a woman he is hired to follow.' },
  { title: 'Rear Window', year: 1954, genre: 'Thriller', description: 'A wheelchair-bound photographer spies on neighbors and becomes convinced one committed murder.' },
  { title: 'Psycho', year: 1960, genre: 'Horror', description: 'A secretary on the run checks into a remote motel run by a young man under his mother\'s domination.' },
  { title: 'North by Northwest', year: 1959, genre: 'Thriller', description: 'An advertising executive is mistaken for a government agent and pursued across the country.' },
  { title: 'Rope', year: 1948, genre: 'Thriller', description: 'Two intellectuals murder a classmate and host a party with the body hidden in the room.' },
  { title: 'Notorious', year: 1946, genre: 'Thriller', description: 'A U.S. agent recruits the daughter of a Nazi to infiltrate a postwar spy ring in Brazil.' },
  { title: 'Rebecca', year: 1940, genre: 'Thriller', description: 'A self-conscious bride is haunted by the memory of her husband\'s glamorous first wife.' },
  { title: 'The Maltese Falcon', year: 1941, genre: 'Thriller', description: 'A private detective takes on a case involving a valuable statuette and a cast of dangerous characters.' },
];

if (movies.length !== 100) {
  console.error(`Expected 100 movies, got ${movies.length}`);
  process.exit(1);
}

const upsert = db.prepare(`
  INSERT INTO items (id, title, description, image_url, year, genre)
  VALUES (@id, @title, @description, @image_url, @year, @genre)
  ON CONFLICT(id) DO UPDATE SET
    title = excluded.title,
    description = excluded.description,
    image_url = excluded.image_url,
    year = excluded.year,
    genre = excluded.genre
`);

async function seed() {
  const cleared = db.prepare('DELETE FROM votes').run();
  console.log(`Cleared ${cleared.changes} vote(s) — fresh start.`);

  let posters = 0;
  for (let i = 0; i < movies.length; i++) {
    const movie = movies[i];
    const id = slug(movie.title);
    process.stdout.write(`[${i + 1}/100] ${movie.title.slice(0, 32).padEnd(32)} `);

    const image_url = await resolvePosterUrl(
      { slug: id, title: movie.title, genre: movie.genre, year: movie.year },
      { tmdbApiKey: process.env.TMDB_API_KEY }
    );

    if (isRealPoster(image_url)) {
      posters++;
    }

    upsert.run({
      id,
      title: movie.title,
      description: movie.description,
      image_url,
      year: movie.year,
      genre: movie.genre,
    });

    console.log(isRealPoster(image_url) ? 'poster' : 'placeholder');
    await new Promise((r) => setTimeout(r, 50));
  }

  const count = db.prepare('SELECT COUNT(*) AS n FROM items').get().n;
  const votes = db.prepare('SELECT COUNT(*) AS n FROM votes').get().n;
  console.log(`\nDone: ${count} movies, ${votes} votes, ${posters} real posters cached.`);
  db.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
