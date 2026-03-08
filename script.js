const stories = [
  {
    topic: "government",
    tag: "Civic Life",
    title: "How County Government Took Shape",
    body: "Frederick County's civic institutions grew out of colonial courthouse culture and expanded through the 19th and 20th centuries as population and services increased. The same public questions seen today about growth, schools, and infrastructure were already present in earlier debates over roads, taxation, and representation.",
    linkage: "Current-event link: Government meetings and policy updates echo the county's long tradition of local decision-making."
  },
  {
    topic: "transport",
    tag: "Roads & Rail",
    title: "Frederick as a Crossroads",
    body: "Frederick developed as a strategic crossroads between the Chesapeake region and the interior. Turnpikes, rail links, and later highways made the county central to trade and military movement. That transportation legacy still defines commuter patterns and regional business.",
    linkage: "Current-event link: Transportation projects and traffic discussions continue a centuries-old crossroads story."
  },
  {
    topic: "agriculture",
    tag: "Farm Heritage",
    title: "Fields, Markets, and County Identity",
    body: "Agriculture has long anchored Frederick County's economy. Grain, dairy, and livestock operations connected local farms with urban markets, while rural communities shaped social and political life. Even with modern industry, farmland remains part of county identity.",
    linkage: "Current-event link: Coverage of farm policy, land use, or food systems connects directly to this heritage."
  },
  {
    topic: "war",
    tag: "Civil War Era",
    title: "The Battle of Monocacy in Context",
    body: "In July 1864, Union and Confederate forces clashed near Frederick in the Battle of Monocacy. Though Union troops were pushed back, the fight delayed Confederate progress toward Washington. Historians often note the battle's strategic impact despite its local destruction.",
    linkage: "Current-event link: National conversations about military memory and public history often return to Monocacy's legacy."
  },
  {
    topic: "health",
    tag: "Public Health",
    title: "From Frontier Medicine to Modern Care",
    body: "Frederick's health systems evolved from small local practices and charitable institutions into modern hospitals and research-linked care. Epidemics, sanitation improvements, and changing demographics repeatedly pushed the county to redesign public health response.",
    linkage: "Current-event link: Health alerts and hospital updates mirror recurring historical challenges in public health planning."
  },
  {
    topic: "education",
    tag: "Schools & Learning",
    title: "Education Across Generations",
    body: "County education grew from church and community-led schooling into a broad public system. Expansion reflected shifts in population, industrial needs, and civic expectations. Educational change in Frederick has consistently tracked social and economic change.",
    linkage: "Current-event link: School board decisions and enrollment news fit into this long educational evolution."
  },
  {
    topic: "environment",
    tag: "Land & Water",
    title: "Stewardship of Rivers and Ridges",
    body: "Frederick County's geography, from river systems to mountain edges, shaped settlement and industry while creating long-term conservation challenges. Flood risk, watershed management, and land preservation are not new concerns but recurring regional themes.",
    linkage: "Current-event link: Weather events, conservation planning, and land debates continue this environmental history."
  },
  {
    topic: "economy",
    tag: "Work & Industry",
    title: "From Market Town to Mixed Economy",
    body: "Frederick transitioned from a market-town economy toward a diverse mix that includes logistics, manufacturing, professional services, and technology. Economic reinvention has happened repeatedly as transportation, war, and policy shifted regional opportunity.",
    linkage: "Current-event link: Jobs reports and business openings reflect a long pattern of adaptation in local industry."
  }
];

const topicKeywords = {
  government: ["council", "county", "city hall", "policy", "election", "budget", "board", "zoning"],
  transport: ["traffic", "road", "highway", "transit", "bridge", "rail", "commute", "construction"],
  agriculture: ["farm", "agriculture", "soil", "harvest", "dairy", "food", "market"],
  war: ["veteran", "military", "war", "battle", "memorial", "defense"],
  health: ["health", "hospital", "clinic", "virus", "public health", "medical"],
  education: ["school", "student", "teacher", "education", "college", "campus"],
  environment: ["climate", "storm", "flood", "river", "water", "environment", "park", "conservation"],
  economy: ["jobs", "business", "economy", "employment", "development", "housing", "industry"]
};

function dayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
}

function pickDeterministicStory() {
  const today = new Date();
  const index = dayOfYear(today) % stories.length;
  return stories[index];
}

function formatDate(date) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(date);
}

function getKeywordsText(headline) {
  return `${headline.title || ""} ${headline.description || ""}`.toLowerCase();
}

function findTopicFromHeadlines(headlines) {
  for (const headline of headlines) {
    const text = getKeywordsText(headline);
    for (const [topic, words] of Object.entries(topicKeywords)) {
      if (words.some((word) => text.includes(word))) {
        return { topic, headline: headline.title || "a local headline" };
      }
    }
  }

  return null;
}

async function loadHeadlines() {
  const endpoints = [
    "https://api.allorigins.win/raw?url=" + encodeURIComponent("https://news.google.com/rss/search?q=Frederick+County+Maryland"),
    "https://api.allorigins.win/raw?url=" + encodeURIComponent("https://news.google.com/rss/search?q=Maryland+news"),
    "https://api.allorigins.win/raw?url=" + encodeURIComponent("https://news.google.com/rss/search?q=United+States+news")
  ];

  for (const url of endpoints) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) {
        continue;
      }

      const xml = await response.text();
      const doc = new DOMParser().parseFromString(xml, "text/xml");
      const items = [...doc.querySelectorAll("item")].slice(0, 8).map((item) => ({
        title: item.querySelector("title")?.textContent || "",
        description: item.querySelector("description")?.textContent || ""
      }));

      if (items.length) {
        return items;
      }
    } catch {
      // Continue to fallback source.
    }
  }

  return [];
}

function renderStory(story, note) {
  const today = new Date();
  document.getElementById("story-date").textContent = formatDate(today);
  document.getElementById("story-tag").textContent = story.tag;
  document.getElementById("story-title").textContent = story.title;
  document.getElementById("story-body").textContent = story.body;
  document.getElementById("story-linkage").textContent = story.linkage;
  document.getElementById("news-note").textContent = note;
}

async function initDailyStory() {
  const deterministicStory = pickDeterministicStory();
  renderStory(
    deterministicStory,
    "Using calendar-based daily rotation while checking current headlines for a tighter topical match."
  );

  const headlines = await loadHeadlines();
  const matched = findTopicFromHeadlines(headlines);

  if (!matched) {
    renderStory(
      deterministicStory,
      "Live headline matching unavailable right now, so today's Frederick history story is selected from the rotating daily archive."
    );
    return;
  }

  const matchedStory = stories.find((story) => story.topic === matched.topic) || deterministicStory;
  const note = `Matched to a current headline theme: ${matched.headline}`;
  renderStory(matchedStory, note);
}

initDailyStory();
